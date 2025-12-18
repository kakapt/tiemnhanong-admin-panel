import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import Login from '../views/auth/Login.vue';
import CategoryManager from '../views/category/CategoryManager.vue';
import ProductList from '../views/product/ProductList.vue';
import ProductEditor from '../views/product/ProductEditor.vue';
import OrderList from '../views/order/OrderList.vue';
import OrderDetails from '../views/order/OrderDetails.vue';
import CouponList from '../views/promotion/CouponList.vue';
import UserList from '../views/user/UserList.vue';

const routes = [
  { path: '/login', component: Login },
  {
    path: '/',
    component: CategoryManager, // We will make this the home for now
    meta: { requiresAuth: true }
  },
  {
    path: '/products',
    component: ProductList,
    meta: { requiresAuth: true }
  },
  {
    path: '/products/:id', // Matches UUIDs and the literal string "new"
    component: ProductEditor,
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    component: OrderList,
    meta: { requiresAuth: true }
  },
  {
    path: '/orders/:id',
    component: OrderDetails,
    meta: { requiresAuth: true }
  },
  {
    path: '/promotions',
    component: CouponList,
    meta: { requiresAuth: true }
  },
  {
    path: '/customers',
    component: () => UserList,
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
