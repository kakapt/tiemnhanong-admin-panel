<template>
  <div class="user-list">
    <a-card title="Customer Management" :bordered="false">
      <template #extra>
        <a-input-search
          v-model:value="userStore.params.search"
          placeholder="Search name, phone, or email..."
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
            {{ record.is_pay_later_approved ? 'Approved' : 'Not Approved' }}
          </a-tag>
        </template>
      
        <template v-if="column.key === 'status'">
          <a-badge :status="record.is_locked ? 'error' : 'success'" :text="record.is_locked ? 'Locked' : 'Active'" />
        </template>
      
        <template v-if="column.key === 'action'">
          <a-button type="link" size="small" @click="openDetails(record)">
            Details & Credit
          </a-button>
          <a-divider type="vertical" />

              <a-popconfirm
    :title="`Are you sure you want to ${record.is_locked ? 'unlock' : 'lock'} this account?`"
    :ok-text="record.is_locked ? 'Unlock' : 'Lock'"
    :ok-button-props="{ danger: !record.is_locked }"
    @confirm="userStore.toggleUserLock(record)"
  >
    <a-button type="link" :danger="!record.is_locked" size="small">
      {{ record.is_locked ? 'Unlock Account' : 'Lock Account' }}
    </a-button>
  </a-popconfirm>

  <a-divider type="vertical" />

          <a-popconfirm
            :title="`Are you sure you want to ${record.is_pay_later_approved ? 'disable' : 'approve'} Pay Later?`"
            @confirm="userStore.togglePayLater(record)"
          >
            <a-button type="link" :danger="record.is_pay_later_approved" size="small">
              {{ record.is_pay_later_approved ? 'Disable' : 'Approve' }}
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
  { title: 'Name', dataIndex: 'name', key: 'name' },
  { title: 'Email/Phone', key: 'contact', customRender: ({ record }) => `${record.email}\n${record.phone_number}` },
  { title: 'Balance', key: 'balance' },
  { title: 'Pay Later', key: 'pay_later' },
  { title: 'Account', key: 'status' },
  { title: 'Actions', key: 'action' }
];

const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

const openDetails = (user) => {
  detailDrawer.value.show(user.user_id);
};

onMounted(() => userStore.fetchUsers());
</script>
