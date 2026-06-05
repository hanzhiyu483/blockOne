import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './index.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/Welcome.vue') },
    {
      path: '/blog',
      component: () => import('./components/Layout.vue'),
      children: [
        { path: '', component: () => import('./pages/Home.vue') },
        { path: 'post/:slug', component: () => import('./pages/Post.vue') },
        { path: 'about', component: () => import('./pages/About.vue') },
        { path: 'archive', component: () => import('./pages/Archive.vue') },
        { path: 'tags', component: () => import('./pages/Tags.vue') },
        { path: 'tags/:tag', component: () => import('./pages/TagPosts.vue') },
        { path: 'albums', component: () => import('./pages/Albums.vue') },
        { path: 'albums/:albumId', component: () => import('./pages/AlbumDetail.vue') },
        { path: 'resume', component: () => import('./pages/Resume.vue') },
        { path: 'nav', component: () => import('./pages/Nav.vue') },
        { path: 'ai', component: () => import('./pages/AiChat.vue') },
      ],
    },
  ],
})

createApp(App).use(router).mount('#root')
