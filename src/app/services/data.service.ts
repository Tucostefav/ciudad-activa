import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  collectionData,
  doc,
  docData,
  getDoc,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from '@angular/fire/firestore';
import type { Observable } from 'rxjs';

import type { Category, CategoryInput } from '../models/category.model';
import type { UserRole } from '../models/enums';
import type { NewReportImage, ReportImage } from '../models/report-image.model';
import type { NewReport, Report, ReportStatus } from '../models/reporte.model';
import type { StatusHistory } from '../models/status-history.model';
import type { SessionData, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class DataService {
  private firestore = inject(Firestore);

  // Todos los reportes, del más reciente al más antiguo (vista del funcionario)
  getReports(): Observable<Report[]> {
    const ref = collection(this.firestore, 'reports');
    const q = query(ref, orderBy('created_at', 'desc'));
    // idField copia el id del documento dentro de cada objeto
    return collectionData(q, { idField: 'id' }) as Observable<Report[]>;
  }

  // Lista en tiempo real de los reportes del usuario actual
  getReportsByOwner(uid: string): Observable<Report[]> {
    const ref = collection(this.firestore, 'reports');
    const q = query(ref, where('owner_uid', '==', uid), orderBy('created_at', 'desc'));
    return collectionData(q, { idField: 'id' }) as Observable<Report[]>;
  }

  // Reportes del inicio: el ciudadano ve los suyos; el funcionario y el admin, todos
  getVisibleReports(user: SessionData): Observable<Report[]> {
    return user.role === 'citizen' ? this.getReportsByOwner(user.uid) : this.getReports();
  }

  getReport(id: string): Observable<Report | undefined> {
    return docData(doc(this.firestore, 'reports', id), { idField: 'id' }) as Observable<Report | undefined>;
  }

  getCategories(): Observable<Category[]> {
    const q = query(collection(this.firestore, 'categories'), orderBy('name'));
    return collectionData(q, { idField: 'id' }) as Observable<Category[]>;
  }

  getStatusHistory(reportId: string): Observable<StatusHistory[]> {
    const ref = collection(this.firestore, 'report_status_history');
    const q = query(ref, where('report_id', '==', reportId), orderBy('changed_at', 'asc'));
    return collectionData(q, { idField: 'id' }) as Observable<StatusHistory[]>;
  }

  // La foto no cambia después de creada: se lee una sola vez, sin escuchar cambios
  async getReportImage(reportId: string): Promise<ReportImage | null> {
    const snapshot = await getDoc(doc(this.firestore, 'report_images', reportId));
    return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as ReportImage) : null;
  }

  // Create: el reporte nace siempre en received y a nombre de quien lo crea.
  // Si trae foto, el reporte y la foto se guardan juntos: o se guardan los dos o ninguno.
  async createReport(data: NewReport, user: SessionData, image?: NewReportImage): Promise<string> {
    const reportRef = doc(collection(this.firestore, 'reports'));
    const batch = writeBatch(this.firestore);
    batch.set(reportRef, {
      ...data,
      owner_uid: user.uid,
      owner_name: user.full_name,
      status: 'received',
      has_image: !!image,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
    if (image) {
      batch.set(doc(this.firestore, 'report_images', reportRef.id), {
        ...image,
        report_id: reportRef.id,
        owner_uid: user.uid,
        created_at: serverTimestamp(),
      });
    }
    await batch.commit();
    return reportRef.id;
  }

  // Update: el funcionario cambia el estado y en la misma operación queda el historial
  async changeStatus(report: Report, newStatus: ReportStatus, officer: SessionData): Promise<void> {
    const batch = writeBatch(this.firestore);
    batch.update(doc(this.firestore, 'reports', report.id), {
      status: newStatus,
      updated_at: serverTimestamp(),
    });
    batch.set(doc(collection(this.firestore, 'report_status_history')), {
      report_id: report.id,
      old_status: report.status,
      new_status: newStatus,
      changed_by_user_id: officer.uid,
      changed_by_name: officer.full_name,
      changed_at: serverTimestamp(),
    });
    await batch.commit();
  }

  // Delete lógico: no se borra el documento, se marca como cancelado
  cancelReport(id: string): Promise<void> {
    return updateDoc(doc(this.firestore, 'reports', id), {
      status: 'cancelled',
      updated_at: serverTimestamp(),
    });
  }

  // --- Administración ---

  // Todas las cuentas (las reglas solo se lo permiten al funcionario y al administrador)
  getUsers(): Observable<User[]> {
    const q = query(collection(this.firestore, 'users'), orderBy('full_name'));
    return collectionData(q, { idField: 'uid' }) as Observable<User[]>;
  }

  // El administrador cambia el rol de otra cuenta; las reglas impiden cambiar el propio
  changeRole(uid: string, role: UserRole): Promise<void> {
    return updateDoc(doc(this.firestore, 'users', uid), { role });
  }

  async createCategory(data: CategoryInput): Promise<string> {
    const ref = await addDoc(collection(this.firestore, 'categories'), data);
    return ref.id;
  }

  // Las categorías no se borran porque los reportes guardan su id
  updateCategory(id: string, data: CategoryInput): Promise<void> {
    return updateDoc(doc(this.firestore, 'categories', id), { ...data });
  }
}
