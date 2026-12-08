import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { addIcons } from 'ionicons';
import { mailOutline, personOutline, lockClosedOutline, flash, arrowForward, alertCircle, eyeOutline, eyeOffOutline } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, IonContent, IonIcon],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  credentials = { email: '', password: '' };
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  constructor(private authService: AuthService, private router: Router) {
    addIcons({ mailOutline, personOutline, lockClosedOutline, flash, arrowForward, alertCircle, eyeOutline, eyeOffOutline });
  }

  goToRegister() {
    this.router.navigate(['/onboarding/registration']);
  }

  onLogin() {
    this.isLoading = true;
    this.errorMessage = '';
    const email = (this.credentials.email || '').trim();
    this.credentials.email = email;

    this.authService.login({
      email,
      password: this.credentials.password
    }).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.roles === 'ETUDIANT') {
          this.authService.evaluateStudentOnboardingState().subscribe(route => {
            this.router.navigate([route]);
          });
        } else if (res.roles === 'COMMERCANT') {
          this.router.navigate(['/merchant']);
        } else {
          this.errorMessage = 'Rôle non autorisé sur mobile.';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = (err?.status === 0 || err?.status === 502 || err?.status === 503 || err?.status === 504)
          ? 'Serveur temporairement indisponible. Vérifiez votre connexion et réessayez.'
          : 'Identifiants invalides. Veuillez réessayer.';
      }
    });
  }
}