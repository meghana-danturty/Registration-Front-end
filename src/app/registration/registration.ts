import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Service, RegistrationPayload } from '../service';

@Component({
  selector: 'app-registration',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './registration.html',
  styleUrl: './registration.css',
})
export class Registration {
  registrationForm: FormGroup;
  selectedFile: File | null = null;
  isSubmitting = false;
  showFeedback = false;
  feedbackMessage = '';
  feedbackType: 'success' | 'error' = 'success';

  constructor(private fb: FormBuilder, private registrationService: Service) {
    this.registrationForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      group: ['', [Validators.required]],
      subgroup: ['', [Validators.required]],
      resume: [null, [Validators.required]]
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      if (file.type === 'application/pdf') {
        this.selectedFile = file;
        this.registrationForm.patchValue({ resume: file });
        this.registrationForm.get('resume')?.updateValueAndValidity();
      } else {
        alert('Please upload only PDF files.');
        input.value = '';
        this.selectedFile = null;
      }
    }
  }

  onSubmit(): void {
    if (!this.registrationForm.valid) {
      this.markFormGroupTouched(this.registrationForm);
      return;
    }

    if (!this.selectedFile) {
      alert('Please upload your resume before submitting.');
      return;
    }

    const payload: RegistrationPayload = {
      name: this.registrationForm.value.name,
      email: this.registrationForm.value.email,
      phoneNum: this.registrationForm.value.phone,
      grp: this.registrationForm.value.group,
      subGrp: this.registrationForm.value.subgroup,
      file: this.selectedFile,
    };

    this.isSubmitting = true;

    this.registrationService.submitRegistration(payload).subscribe({
      next: response => {
        this.setFeedback(response.message || 'Registration submitted successfully!', 'success');
        this.registrationForm.reset();
        this.selectedFile = null;
        this.isSubmitting = false;
      },
      error: error => {
        const backendMessage = this.extractErrorMessage(error);
        this.setFeedback(backendMessage, 'error');
        this.isSubmitting = false;
      }
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.registrationForm.get(fieldName);
    if (control?.hasError('required') && control?.touched) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (control?.hasError('email') && control?.touched) {
      return 'Please enter a valid email address';
    }
    if (control?.hasError('pattern') && control?.touched) {
      if (fieldName === 'phone') {
        return 'Please enter a valid phone number';
      }
      return 'Please enter a valid value';
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Name',
      email: 'Email',
      phone: 'Phone Number',
      group: 'Group',
      subgroup: 'Sub-Group',
      resume: 'Resume'
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const control = this.registrationForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  closeFeedback(): void {
    this.showFeedback = false;
  }

  private setFeedback(message: string, type: 'success' | 'error'): void {
    this.feedbackMessage = message;
    this.feedbackType = type;
    this.showFeedback = true;
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const backendError = error.error;

      if (typeof backendError === 'string' && backendError.trim().length > 0) {
        return backendError;
      }

      if (backendError && typeof backendError === 'object') {
        const maybeMessage = (backendError as { message?: unknown }).message;
        if (typeof maybeMessage === 'string' && maybeMessage.trim().length > 0) {
          return maybeMessage;
        }

        const maybeError = (backendError as { error?: unknown }).error;
        if (typeof maybeError === 'string' && maybeError.trim().length > 0) {
          return maybeError;
        }
      }

      if (error.message) {
        return error.message;
      }
    }

    if (typeof error === 'string' && error.trim().length > 0) {
      return error;
    }

    if (error && typeof error === 'object' && 'message' in error) {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }

    return 'Failed to submit registration. Please try again.';
  }
}
