import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Login from '../views/auth/Login.vue';
import CategoryManager from '../views/category/CategoryManager.vue';

const routes = [
  { path: '/login', component: Login },
  { 
    path: '/', 
    component: CategoryManager, // We will make this the home for now
    meta: { requiresAuth: true } 
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guard: Protect pages
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  
  if (to.meta.requiresAuth && !authStore.token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
