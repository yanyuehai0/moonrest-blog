'use client'

import dynamic from 'next/dynamic'
import 'swagger-ui-react/swagger-ui.css'

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false })

const spec = {
  openapi: '3.0.0',
  info: {
    title: 'MoonRest Blog API',
    version: '1.0.0',
    description: 'MoonRest 个人博客 API 文档',
  },
  servers: [
    { url: 'http://localhost:8888/api', description: '本地开发环境' },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'token',
        description: '登录后获取的 token cookie',
      },
    },
  },
  paths: {
    '/auth/login': {
      post: {
        tags: ['认证'],
        summary: '用户登录',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['username', 'password'],
                properties: {
                  username: { type: 'string', example: 'admin' },
                  password: { type: 'string', example: 'password' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: '登录成功，cookie 被设置' },
          '401': { description: '用户名或密码错误' },
          '400': { description: '请求参数错误' },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['认证'],
        summary: '用户登出',
        responses: {
          '200': { description: '登出成功，cookie 被清除' },
        },
      },
    },
    '/posts': {
      get: {
        tags: ['文章'],
        summary: '获取文章列表',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: {
          '200': {
            description: '文章列表',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    posts: { type: 'array', items: { $ref: '#/components/schemas/Post' } },
                    total: { type: 'integer' },
                    page: { type: 'integer' },
                    totalPages: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['文章'],
        summary: '创建文章',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'slug', 'content'],
                properties: {
                  title: { type: 'string', maxLength: 200 },
                  slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
                  content: { type: 'string' },
                  excerpt: { type: 'string' },
                  published: { type: 'boolean', default: false },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: '创建成功' },
          '401': { description: '未登录' },
          '400': { description: '参数错误' },
        },
      },
    },
    '/posts/{id}': {
      get: {
        tags: ['文章'],
        summary: '获取文章详情',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' }, description: '文章 ID 或 slug' },
        ],
        responses: {
          '200': { description: '文章详情' },
          '404': { description: '文章不存在' },
        },
      },
      patch: {
        tags: ['文章'],
        summary: '标记文章已读',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: '已更新阅读记录' },
          '401': { description: '未登录' },
          '404': { description: '文章不存在' },
        },
      },
    },
    '/portfolio': {
      get: {
        tags: ['作品集'],
        summary: '获取作品集列表',
        parameters: [
          { name: 'type', in: 'query', schema: { type: 'string', enum: ['dev', 'design'] } },
          { name: 'tag', in: 'query', schema: { type: 'string' } },
          { name: 'featured', in: 'query', schema: { type: 'string', enum: ['true', 'false'] } },
        ],
        responses: {
          '200': { description: '作品集列表' },
        },
      },
      post: {
        tags: ['作品集'],
        summary: '创建作品',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'slug', 'description', 'type', 'tags'],
                properties: {
                  title: { type: 'string' },
                  slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
                  description: { type: 'string' },
                  type: { type: 'string', enum: ['dev', 'design'] },
                  images: { type: 'array', items: { type: 'string' } },
                  techStack: { type: 'array', items: { type: 'string' } },
                  demoUrl: { type: 'string', format: 'uri' },
                  repoUrl: { type: 'string', format: 'uri' },
                  tags: { type: 'array', items: { type: 'string' } },
                  featured: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: '创建成功' },
          '401': { description: '未登录' },
        },
      },
    },
    '/portfolio/{id}': {
      get: {
        tags: ['作品集'],
        summary: '获取作品详情',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: '作品详情' },
          '404': { description: '作品不存在' },
        },
      },
      put: {
        tags: ['作品集'],
        summary: '更新作品',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  slug: { type: 'string' },
                  description: { type: 'string' },
                  type: { type: 'string', enum: ['dev', 'design'] },
                  images: { type: 'array', items: { type: 'string' } },
                  techStack: { type: 'array', items: { type: 'string' } },
                  demoUrl: { type: 'string' },
                  repoUrl: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  featured: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: '更新成功' },
          '401': { description: '未登录' },
        },
      },
      delete: {
        tags: ['作品集'],
        summary: '删除作品',
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': { description: '删除成功' },
          '401': { description: '未登录' },
        },
      },
    },
    '/tags': {
      get: {
        tags: ['标签'],
        summary: '获取所有标签及其统计',
        responses: {
          '200': {
            description: '标签列表',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      name: { type: 'string' },
                      counts: {
                        type: 'object',
                        properties: {
                          posts: { type: 'integer' },
                          portfolio: { type: 'integer' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/search': {
      get: {
        tags: ['搜索'],
        summary: '搜索文章和作品集',
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: '搜索结果',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    posts: { type: 'array', items: { $ref: '#/components/schemas/Post' } },
                    portfolio: { type: 'array', items: { $ref: '#/components/schemas/PortfolioItem' } },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  schemas: {
    Post: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        slug: { type: 'string' },
        excerpt: { type: 'string' },
        content: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
        tags: { type: 'string', description: 'JSON 字符串数组' },
      },
    },
    PortfolioItem: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        slug: { type: 'string' },
        description: { type: 'string' },
        type: { type: 'string', enum: ['dev', 'design'] },
        images: { type: 'array', items: { type: 'string' } },
        techStack: { type: 'array', items: { type: 'string' } },
        demoUrl: { type: 'string' },
        repoUrl: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        featured: { type: 'boolean' },
      },
    },
  },
}

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">API 文档</h1>
          <p className="text-muted-foreground mt-2">MoonRest Blog API - 在线预览</p>
        </div>
        <SwaggerUI spec={spec} />
      </div>
    </div>
  )
}