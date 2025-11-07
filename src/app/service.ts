import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RegistrationPayload {
  name: string;
  email: string;
  phoneNum: string;
  grp: string;
  subGrp: string;
  file: File;
}

export interface RegistrationResponse {
  id: number;
  name: string;
  email: string;
  phoneNum: string;
  grp: string;
  subGrp?: string;
  originalFileName: string;
  filePath: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class Service {
  private readonly registrationUrl = 'https://registration-1ln6.onrender.com/api/registration';

  constructor(private http: HttpClient) {}

  submitRegistration(payload: RegistrationPayload): Observable<RegistrationResponse> {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('email', payload.email);
    formData.append('phoneNum', payload.phoneNum);
    formData.append('grp', payload.grp);
    formData.append('subGrp', payload.subGrp);
    formData.append('file', payload.file, payload.file.name);

    return this.http.post<RegistrationResponse>(this.registrationUrl, formData);
  }
}
