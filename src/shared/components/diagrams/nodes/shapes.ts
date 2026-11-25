/**
 * NODE SILHOUETTES
 * ================
 *
 * Every node type gets a shape that reads instantly before its label is read:
 * files look like files, databases like databases, routers like routers.
 */

import type { NodeType } from '../types';

export type NodeShapeKind =
  | 'file'
  | 'folder'
  | 'database'
  | 'server'
  | 'router'
  | 'switch'
  | 'access-point'
  | 'firewall'
  | 'cloud'
  | 'browser'
  | 'terminal'
  | 'process'
  | 'key'
  | 'lock'
  | 'unlock'
  | 'certificate'
  | 'user'
  | 'attacker'
  | 'target'
  | 'warning'
  | 'shield'
  | 'queue'
  | 'storage'
  | 'monitor'
  | 'laptop'
  | 'mobile'
  | 'component'
  | 'container'
  | 'note'
  | 'fallback';

export const NODE_SHAPE_MAP: Partial<Record<NodeType, NodeShapeKind>> = {
  // Networking
  'router': 'router',
  'switch': 'switch',
  'hub': 'switch',
  'bridge': 'switch',
  'firewall': 'firewall',
  'access-point': 'access-point',
  'load-balancer': 'router',
  'vpn-gateway': 'router',
  'proxy': 'server',

  // Computers & devices
  'server': 'server',
  'client': 'monitor',
  'workstation': 'monitor',
  'laptop': 'laptop',
  'mobile': 'mobile',
  'iot-device': 'component',

  // Web & software
  'web-server': 'server',
  'app-server': 'server',
  'database': 'database',
  'cache': 'database',
  'queue': 'queue',
  'api-gateway': 'component',
  'cdn': 'cloud',
  'reverse-proxy': 'server',
  'microservice': 'component',
  'container': 'container',
  'browser': 'browser',

  // Cloud & virtualization
  'cloud-service': 'cloud',
  'vm': 'server',
  'kubernetes-cluster': 'container',
  'kubernetes-pod': 'container',
  'storage-bucket': 'storage',
  'region': 'note',
  'availability-zone': 'note',
  'vpc': 'note',
  'subnet': 'router',

  // Services
  'dns-server': 'server',
  'dhcp-server': 'server',
  'smtp-server': 'server',
  'mail-server': 'server',
  'auth-server': 'server',
  'directory-service': 'server',
  'monitoring': 'server',
  'logging': 'server',

  // Security
  'attacker': 'attacker',
  'defender': 'shield',
  'target': 'target',
  'ids': 'shield',
  'ips': 'shield',
  'edr': 'shield',
  'siem': 'shield',
  'honeypot': 'target',
  'vulnerability': 'warning',
  'exploit': 'warning',
  'security-control': 'shield',

  // Cryptography
  'plaintext': 'file',
  'ciphertext': 'lock',
  'encryption-process': 'lock',
  'decryption-process': 'unlock',
  'key': 'key',
  'certificate': 'certificate',
  'certificate-authority': 'certificate',
  'hash-function': 'process',
  'signature': 'certificate',

  // Data & storage
  'data-store': 'database',
  'file-system': 'file',
  'backup': 'storage',
  'replica': 'database',
  'data-pipeline': 'process',

  // Users & identity
  'user': 'user',
  'admin': 'user',
  'identity': 'user',
  'credentials': 'key',

  // Generic
  'process': 'process',
  'service': 'component',
  'component': 'component',
  'external-service': 'component',
  'note': 'note',
  'group-label': 'note',
};

export function getNodeShape(type: string): NodeShapeKind {
  return NODE_SHAPE_MAP[type as NodeType] ?? 'fallback';
}
