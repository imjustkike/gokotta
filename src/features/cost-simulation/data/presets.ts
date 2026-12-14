import type { Edge, Node } from '@xyflow/react';
import type { NodeConfig, SimulationVariables } from '@/features/pricing-catalog/types/pricing';

export type ServiceNodeData = {
  config: NodeConfig;
};

export type ArchitectureNode = Node<ServiceNodeData, 'serviceNode'>;

export interface ArchitecturePreset {
  id: string;
  nameKey: string;
  descriptionKey: string;
  defaultVars: SimulationVariables;
  nodes: ArchitectureNode[];
  edges: Edge[];
}

export const ARCHITECTURE_PRESETS: ArchitecturePreset[] = [
  {
    id: 'ride-hailing',
    nameKey: 'presets.rideHailing.name',
    descriptionKey: 'presets.rideHailing.description',
    defaultVars: {
      monthlyActiveUsers: 25000,
      avgSessionsPerUser: 12,
      avgTransactionValue: 18,
      cacheHitRate: 0.2,
    },
    nodes: [
      {
        id: 'rh-cloud-run',
        type: 'serviceNode',
        position: { x: 80, y: 140 },
        data: {
          config: {
            catalogId: 'gcp-cloud-run',
            opsMultiplier: 12,
            bypassCache: false,
          },
        },
      },
      {
        id: 'rh-firestore',
        type: 'serviceNode',
        position: { x: 400, y: 40 },
        data: {
          config: {
            catalogId: 'gcp-firestore-reads',
            opsMultiplier: 25,
            bypassCache: false,
          },
        },
      },
      {
        id: 'rh-maps',
        type: 'serviceNode',
        position: { x: 400, y: 240 },
        data: {
          config: {
            catalogId: 'gcp-maps-places',
            opsMultiplier: 1.5,
            bypassCache: false,
          },
        },
      },
      {
        id: 'rh-stripe',
        type: 'serviceNode',
        position: { x: 720, y: 40 },
        data: {
          config: {
            catalogId: 'stripe-payments',
            opsMultiplier: 0.25,
            bypassCache: true,
          },
        },
      },
      {
        id: 'rh-fcm',
        type: 'serviceNode',
        position: { x: 720, y: 240 },
        data: {
          config: {
            catalogId: 'gcp-fcm-messaging',
            opsMultiplier: 2,
            bypassCache: true,
          },
        },
      },
    ],
    edges: [
      { id: 'e-rh-1', source: 'rh-cloud-run', target: 'rh-firestore', animated: true },
      { id: 'e-rh-2', source: 'rh-cloud-run', target: 'rh-maps', animated: true },
      { id: 'e-rh-3', source: 'rh-firestore', target: 'rh-stripe' },
      { id: 'e-rh-4', source: 'rh-maps', target: 'rh-fcm' },
    ],
  },
  {
    id: 'saas-ai',
    nameKey: 'presets.saasAi.name',
    descriptionKey: 'presets.saasAi.description',
    defaultVars: {
      monthlyActiveUsers: 10000,
      avgSessionsPerUser: 15,
      avgTransactionValue: 49,
      cacheHitRate: 0.3,
    },
    nodes: [
      {
        id: 'ai-vercel',
        type: 'serviceNode',
        position: { x: 60, y: 140 },
        data: {
          config: {
            catalogId: 'vercel-nextjs-hosting',
            opsMultiplier: 10,
            bypassCache: false,
          },
        },
      },
      {
        id: 'ai-supabase',
        type: 'serviceNode',
        position: { x: 380, y: 40 },
        data: {
          config: {
            catalogId: 'supabase-postgres',
            opsMultiplier: 18,
            bypassCache: false,
          },
        },
      },
      {
        id: 'ai-gemini',
        type: 'serviceNode',
        position: { x: 380, y: 240 },
        data: {
          config: {
            catalogId: 'llm-gemini-flash',
            opsMultiplier: 1800,
            bypassCache: false,
          },
        },
      },
      {
        id: 'ai-gpt4o',
        type: 'serviceNode',
        position: { x: 700, y: 140 },
        data: {
          config: {
            catalogId: 'llm-gpt-4o',
            opsMultiplier: 900,
            bypassCache: true,
          },
        },
      },
      {
        id: 'ai-resend',
        type: 'serviceNode',
        position: { x: 700, y: 320 },
        data: {
          config: {
            catalogId: 'resend-email',
            opsMultiplier: 0.4,
            bypassCache: true,
          },
        },
      },
    ],
    edges: [
      { id: 'e-ai-1', source: 'ai-vercel', target: 'ai-supabase', animated: true },
      { id: 'e-ai-2', source: 'ai-vercel', target: 'ai-gemini', animated: true },
      { id: 'e-ai-3', source: 'ai-gemini', target: 'ai-gpt4o', animated: true },
      { id: 'e-ai-4', source: 'ai-supabase', target: 'ai-resend' },
    ],
  },
  {
    id: 'serverless-api',
    nameKey: 'presets.serverlessApi.name',
    descriptionKey: 'presets.serverlessApi.description',
    defaultVars: {
      monthlyActiveUsers: 80000,
      avgSessionsPerUser: 20,
      avgTransactionValue: 20,
      cacheHitRate: 0.35,
    },
    nodes: [
      {
        id: 'aws-apigw',
        type: 'serviceNode',
        position: { x: 60, y: 150 },
        data: {
          config: {
            catalogId: 'aws-api-gateway',
            opsMultiplier: 15,
            bypassCache: false,
          },
        },
      },
      {
        id: 'aws-lam',
        type: 'serviceNode',
        position: { x: 390, y: 150 },
        data: {
          config: {
            catalogId: 'aws-lambda',
            opsMultiplier: 15,
            bypassCache: false,
          },
        },
      },
      {
        id: 'aws-s3',
        type: 'serviceNode',
        position: { x: 720, y: 40 },
        data: {
          config: {
            catalogId: 'aws-s3-requests',
            opsMultiplier: 6,
            bypassCache: false,
          },
        },
      },
      {
        id: 'aws-ddb',
        type: 'serviceNode',
        position: { x: 720, y: 260 },
        data: {
          config: {
            catalogId: 'aws-dynamodb-reads',
            opsMultiplier: 20,
            bypassCache: false,
          },
        },
      },
    ],
    edges: [
      { id: 'e-aws-1', source: 'aws-apigw', target: 'aws-lam', animated: true },
      { id: 'e-aws-2', source: 'aws-lam', target: 'aws-s3', animated: true },
      { id: 'e-aws-3', source: 'aws-lam', target: 'aws-ddb', animated: true },
    ],
  },
];
