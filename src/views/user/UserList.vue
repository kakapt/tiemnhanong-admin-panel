<template>
  <div class="user-list">
    <a-card title="Quản lý khách hàng" :bordered="false">
      <template #extra>
        <a-input-search
          v-model:value="userStore.params.search"
          placeholder="Tìm theo tên, số điện thoại hoặc email..."
          style="width: 300px"
          @search="userStore.setSearch"
        />
      </template>

      <a-table
        :columns="columns"
        :data-source="userStore.users"
        :loading="userStore.loading"
        :pagination="{
          current: userStore.params.page,
          pageSize: userStore.params.limit,
          total: userStore.total,
          onChange: (page) => userStore.setPage(page)
        }"
        row-key="user_id"
      >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'balance'">
          <a-tag :color="record.current_credit_balance > 0 ? 'blue' : 'gray'">
            {{ formatCurrency(record.current_credit_balance) }}
          </a-tag>
        </template>
      
        <template v-if="column.key === 'pay_later'">
          <a-tag :color="record.is_pay_later_approved ? 'green' : 'orange'">
            {{ record.is_pay_later_approved ? 'Đã duyệt' : 'Chưa duyệt' }}
          </a-tag>
        </template>
      
        <template v-if="column.key === 'status'">
          <a-badge :status="record.is_locked ? 'error' : 'success'" :text="record.is_locked ? 'Đã khóa' : 'Hoạt động'" />
        </template>
      
        <template v-if="column.key === 'action'">
          <a-button type="link" size="small" @click="openDetails(record)">
            Chi tiết & Tín dụng
          </a-button>
          <a-divider type="vertical" />

              <a-popconfirm
    :title="`Bạn có chắc muốn ${record.is_locked ? 'mở khóa' : 'khóa'} tài khoản này?`"
    :ok-text="record.is_locked ? 'Mở khóa' : 'Khóa'"
    :ok-button-props="{ danger: !record.is_locked }"
    @confirm="userStore.toggleUserLock(record)"
  >
    <a-button type="link" :danger="!record.is_locked" size="small">
      {{ record.is_locked ? 'Mở khóa' : 'Khóa tài khoản' }}
    </a-button>
  </a-popconfirm>

  <a-divider type="vertical" />

          <a-popconfirm
            :title="`Bạn có chắc muốn ${record.is_pay_later_approved ? 'tắt' : 'bật'} Mua trước trả sau?`"
            @confirm="userStore.togglePayLater(record)"
          >
            <a-button type="link" :danger="record.is_pay_later_approved" size="small">
              {{ record.is_pay_later_approved ? 'Tắt' : 'Duyệt' }}
            </a-button>
          </a-popconfirm>
        </template>
      </template>
      </a-table>
    </a-card>

    <UserDetailDrawer ref="detailDrawer" @updated="userStore.fetchUsers" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useUserStore } from '@/stores/user';
import UserDetailDrawer from './UserDetailDrawer.vue';

const userStore = useUserStore();
const detailDrawer = ref(null);

const columns = [
  { title: 'Tên', dataIndex: 'name', key: 'name' },
  { title: 'Email/Điện thoại', key: 'contact', customRender: ({ record }) => record.phone_number ? `${record.email}\n${record.phone_number}` : record.email },
  { title: 'Số dư', key: 'balance' },
  { title: 'Trả sau', key: 'pay_later' },
  { title: 'Tài khoản', key: 'status' },
  { title: 'Thao tác', key: 'action' }
];

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

const openDetails = (user) => {
  detailDrawer.value.show(user.user_id);
};

onMounted(() => userStore.fetchUsers());
</script>
