import { NextResponse } from 'next/server';

export async function GET() {
  const openApiSpec = {
    openapi: '3.0.3',
    info: {
      title: 'Interview BBS Question Bank API',
      version: '1.0.0',
      description: 'Anonymized, atomic interview question bank supporting retrieval and community contributions.',
    },
    servers: [
      {
        url: 'https://interview-bbs.vercel.app',
        description: 'Production Serverless Cloud',
      },
    ],
    paths: {
      '/api/experiences': {
        get: {
          summary: 'Search interview questions',
          description: 'Search pure problem statements and numbered requirements by company, role, level, or category.',
          parameters: [
            { name: 'company', in: 'query', schema: { type: 'string' }, description: 'Target company (e.g. Google, Meta, Amazon)' },
            { name: 'role', in: 'query', schema: { type: 'string' }, description: 'Target role (e.g. Software Engineer, Machine Learning Engineer)' },
            { name: 'category', in: 'query', schema: { type: 'string', enum: ['Coding', 'System Design'] }, description: 'Problem category' },
            { name: 'keyword', in: 'query', schema: { type: 'string' }, description: 'Search keywords' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 }, description: 'Number of results to return' },
          ],
          responses: {
            '200': {
              description: 'Successful query',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      items: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: { type: 'string' },
                            company: { type: 'string' },
                            role: { type: 'string' },
                            level: { type: 'string' },
                            category: { type: 'string' },
                            title: { type: 'string' },
                            requirements: { type: 'array', items: { type: 'string' } },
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
        post: {
          summary: 'Submit a new question',
          description: 'Submit an atomic interview problem anonymously. Optionally include a submitter_id for private retrieval.',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['company', 'role', 'category', 'title', 'requirements'],
                  properties: {
                    company: { type: 'string' },
                    role: { type: 'string' },
                    level: { type: 'string' },
                    category: { type: 'string', enum: ['Coding', 'System Design'] },
                    title: { type: 'string' },
                    requirements: { type: 'array', items: { type: 'string' } },
                    submitter_id: { type: 'string', description: 'Optional personal ID for self retrieval' },
                  },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Question successfully recorded',
            },
          },
        },
      },
      '/api/companies': {
        get: {
          summary: 'List company stats',
          description: 'Retrieve question counts and company list.',
          responses: {
            '200': {
              description: 'Successful retrieval',
            },
          },
        },
      },
    },
  };

  return NextResponse.json(openApiSpec, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'application/json',
    },
  });
}
