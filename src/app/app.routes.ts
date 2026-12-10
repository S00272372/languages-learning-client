import { Routes } from '@angular/router';
import { CourseList } from './features/courses/pages/course-list/course-list';
import { CourseDetails } from './features/courses/pages/course-details/course-details';
import { CourseForm } from './features/courses/pages/course-form/course-form';
import { Register } from './features/auth/pages/register/register';
import { Login } from './features/auth/pages/login/login';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'courses',
    pathMatch: 'full',
  },
  {
    path: 'courses',
    component: CourseList,
  },
{
    path: 'courses/new',
    component: CourseForm,
  },
{
    path: 'courses/:id/edit',
    component: CourseForm,
  },
  {
    path: 'courses/:id',
    component: CourseDetails,
  },
  {
    path: 'register',
    component: Register,
  },
  {
    path: 'login',
    component: Login,
  },
];