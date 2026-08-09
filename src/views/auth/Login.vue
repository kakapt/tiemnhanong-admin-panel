<template>
  <div class="login-container">
    <a-card title="Đăng nhập quản trị" style="width: 400px">
      <a-form
        layout="vertical"
        :model="formState"
        @finish="handleLogin"
      >
        <a-form-item label="Email" name="email" :rules="[{ required: true, message: 'Vui lòng nhập email' }]">
          <a-input v-model:value="formState.email" />
        </a-form-item>

        <a-form-item label="Mật khẩu" name="password" :rules="[{ required: true, message: 'Vui lòng nhập mật khẩu' }]">
          <a-input-password v-model:value="formState.password" />
        </a-form-item>

        <a-button type="primary" html-type="submit" block :loading="loading">
          Đăng nhập
        </a-button>
      </a-form>
    </a-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();
const loading = ref(false);

const formState = reactive({ email: '', password: '' });

const handleLogin = async () => {
  loading.value = true;
  const success = await authStore.login(formState.email, formState.password);
  loading.value = false;

  if (success) {
    router.push('/');
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f0f2f5;
}
</style>
