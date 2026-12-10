import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { RegisterUserDto } from '../../../../core/models/user';
import { notBlank } from '../../../../shared/validators/not-blank.validator';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthCustomService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  saving = signal(false);
  saveError = signal<string | null>(null);

  //same rules as the api so the server does not have to say no
  registerForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100), notBlank]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(64)]],
  });

  onSubmit(): void {
    const newUser: RegisterUserDto = this.registerForm.getRawValue();

    this.saving.set(true);
    this.saveError.set(null);
    this.registerForm.disable();

    this.authService.addUser(newUser).subscribe({
      next: () => {
        this.snackBar.open('Account created, please log in', 'Close', { duration: 10000 });
        this.router.navigate(['/login']);
      },
      error: (err: Error) => {
        this.saveError.set(err.message);
        this.saving.set(false);
        this.registerForm.enable();
      },
    });
  }
}
