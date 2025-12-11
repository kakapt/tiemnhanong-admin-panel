import { createApp } from 'vue';
import { createPinia } from 'pinia';
import Antd from 'ant-design-vue';
import App from './App.vue';
import router from './router';

// Import Ant Design CSS
import 'ant-design-vue/dist/reset.css';

const app = createApp(App);

app.use(createPinia()); // Enable State Management
app.use(router);        // Enable Routing
app.use(Antd);          // Enable UI Library

app.mount('#app');
