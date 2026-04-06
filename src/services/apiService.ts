// API服务，实现加密请求和响应处理

const API_BASE_URL = 'http://47.83.9.242/api';
const ENCRYPTION_KEY = 'your-secret-key-here'; // 与后端一致

// 加密函数
const encrypt = (text: string): string => {
  // 这里使用简单的Base64编码作为示例，实际项目中应该使用更安全的加密算法
  return btoa(unescape(encodeURIComponent(text)));
};

// 解密函数
const decrypt = (text: string): string => {
  // 这里使用简单的Base64解码作为示例，实际项目中应该使用更安全的解密算法
  return decodeURIComponent(escape(atob(text)));
};

// API请求函数
async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // 处理请求体加密
  if (options.body) {
    const encryptedBody = encrypt(JSON.stringify(options.body));
    options.body = encryptedBody;
  }
  
  // 设置请求头
  const headers = {
    'Content-Type': 'application/json',
    'x-encrypted': 'true',
    'x-encrypt-response': 'true',
    ...options.headers,
  };
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });
    
    const data = await response.json();
    
    // 处理加密响应
    if (data.encrypted) {
      const decryptedData = decrypt(data.encrypted);
      return JSON.parse(decryptedData) as T;
    }
    
    return data as T;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
}

// 具体API方法
export const apiService = {
  // 认证相关
  auth: {
    register: (userData: any) => apiRequest('/auth/register', {
      method: 'POST',
      body: userData,
    }),
    login: (credentials: any) => apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    }),
    getCurrentUser: (token: string) => apiRequest('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  },
  
  // 社区相关
  community: {
    getPosts: (page = 1, limit = 10) => apiRequest(`/community/posts?page=${page}&limit=${limit}`),
    createPost: (postData: any, token: string) => apiRequest('/community/posts', {
      method: 'POST',
      body: postData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    getPost: (id: string) => apiRequest(`/community/posts/${id}`),
    updatePost: (id: string, postData: any, token: string) => apiRequest(`/community/posts/${id}`, {
      method: 'PUT',
      body: postData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    deletePost: (id: string, token: string) => apiRequest(`/community/posts/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    likePost: (id: string, token: string) => apiRequest(`/community/posts/${id}/like`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    getComments: (postId: string, page = 1, limit = 20) => apiRequest(`/community/comments?postId=${postId}&page=${page}&limit=${limit}`),
    createComment: (commentData: any, token: string) => apiRequest('/community/comments', {
      method: 'POST',
      body: commentData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    likeComment: (id: string, token: string) => apiRequest(`/community/comments/${id}/like`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  },
  
  // 用户相关
  user: {
    follow: (userId: string, token: string) => apiRequest(`/users/${userId}/follow`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    unfollow: (userId: string, token: string) => apiRequest(`/users/${userId}/unfollow`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    getFollowers: (userId: string) => apiRequest(`/users/${userId}/followers`),
    getFollowing: (userId: string) => apiRequest(`/users/${userId}/following`),
    checkFollow: (userId: string, token: string) => apiRequest(`/users/${userId}/check-follow`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    uploadAvatar: (formData: FormData, token: string) => {
      // 文件上传特殊处理，不使用加密
      return fetch(`${API_BASE_URL}/auth/upload-avatar`, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).then(response => response.json());
    },
    getLearningProgress: (token: string) => apiRequest('/users/learning-progress', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    updateLearningProgress: (progressData: any, token: string) => apiRequest('/users/learning-progress', {
      method: 'PUT',
      body: progressData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    getCheckinData: (token: string) => apiRequest('/users/checkin-data', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    updateCheckinData: (checkinData: any, token: string) => apiRequest('/users/checkin-data', {
      method: 'PUT',
      body: checkinData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  },
  
  // 动物相关
  animals: {
    getAnimals: (category?: string, page = 1, limit = 10) => {
      let url = `/animals?page=${page}&limit=${limit}`;
      if (category) {
        url += `&category=${category}`;
      }
      return apiRequest(url);
    },
    getAnimal: (id: string) => apiRequest(`/animals/${id}`),
    searchAnimals: (query: string) => apiRequest(`/animals/search?q=${encodeURIComponent(query)}`),
  },
  
  // 分类相关
  categories: {
    getCategories: () => apiRequest('/categories'),
  },
  
  // 趣闻相关
  funFacts: {
    getFunFacts: (category?: string) => {
      let url = '/animal-fun-facts';
      if (category) {
        url += `?category=${category}`;
      }
      return apiRequest(url);
    },
  },
  
  // 动物园相关
  zoos: {
    getZoos: (location?: string) => {
      let url = '/zoos';
      if (location) {
        url += `?location=${encodeURIComponent(location)}`;
      }
      return apiRequest(url);
    },
    getZoo: (id: string) => apiRequest(`/zoos/${id}`),
  },
  
  // 观察记录相关
  observations: {
    createObservation: (observationData: any, token: string) => apiRequest('/observations', {
      method: 'POST',
      body: observationData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    getObservations: (token: string) => apiRequest('/observations', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  },
  
  // 收藏相关
  collections: {
    addToCollection: (animalId: string, token: string) => apiRequest('/collections', {
      method: 'POST',
      body: { animalId },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    getCollection: (token: string) => apiRequest('/collections', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  },
  
  // 图像识别相关
  recognition: {
    recognizeAnimal: (formData: FormData, token: string) => {
      // 文件上传特殊处理，不使用加密
      return fetch(`${API_BASE_URL}/recognition/animal`, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }).then(response => response.json());
    },
  },
};

export default apiService;