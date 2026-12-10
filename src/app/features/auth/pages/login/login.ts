import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { LoginUserDto } from '../../../../core/models/user';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthCustomService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  returnUrl = '';
  saving = signal(false);
  saveError = signal<string | null>(null);

  loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    //where the guard sent us from, home if we came straight here
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  onSubmit(): void {
    const credentials: LoginUserDto = this.loginForm.getRawValue();

    this.saving.set(true);
    this.saveError.set(null);
    this.loginForm.disable();

    this.authService.login(credentials).subscribe({
      next: () => {
        this.snackBar.open(`Welcome ${this.authService.currentUser()?.name}`, 'Close', {
          duration: 5000,
        });
        this.router.navigateByUrl(this.returnUrl);
      },
      error: (err: Error) => {
        this.saveError.set(err.message);
        this.saving.set(false);
        this.loginForm.enable();
      },
    });
  }
}
