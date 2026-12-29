import { describe, it, expect } from 'vitest';
import {
  calculateSubnet,
  isIpInNetwork,
  netmaskToPrefix,
  parseCidr,
  prefixToNetmask,
  splitNetwork,
  ipToInt,
  intToIp,
} from '../src/subnet.js';

describe('calculateSubnet', () => {
  it('/24', () => {
    const r = calculateSubnet('192.168.1.10/24');
    expect(r.network).toBe('192.168.1.0');
    expect(r.broadcast).toBe('192.168.1.255');
    expect(r.netmask).toBe('255.255.255.0');
    expect(r.wildcard).toBe('0.0.0.255');
    expect(r.firstHost).toBe('192.168.1.1');
    expect(r.lastHost).toBe('192.168.1.254');
    expect(r.usableHosts).toBe(254);
  });

  it('/26', () => {
    const r = calculateSubnet('10.0.0.70/26');
    expect(r.network).toBe('10.0.0.64');
    expect(r.broadcast).toBe('10.0.0.127');
    expect(r.usableHosts).toBe(62);
  });

  it('/16', () => {
    const r = calculateSubnet('172.16.5.9/16');
    expect(r.network).toBe('172.16.0.0');
    expect(r.broadcast).toBe('172.16.255.255');
    expect(r.usableHosts).toBe(65534);
  });

  it('/30 punya 2 host', () => {
    expect(calculateSubnet('192.168.1.1/30').usableHosts).toBe(2);
  });

  it('/31 punya 2 host tanpa broadcast terpisah', () => {
    const r = calculateSubnet('192.168.1.0/31');
    expect(r.usableHosts).toBe(2);
    expect(r.firstHost).toBe('192.168.1.0');
    expect(r.lastHost).toBe('192.168.1.1');
  });

  it('/32 punya 1 host', () => {
    const r = calculateSubnet('192.168.1.5/32');
    expect(r.usableHosts).toBe(1);
    expect(r.firstHost).toBe('192.168.1.5');
    expect(r.lastHost).toBe('192.168.1.5');
  });

  it('/0', () => {
    const r = calculateSubnet('1.2.3.4/0');
    expect(r.network).toBe('0.0.0.0');
    expect(r.broadcast).toBe('255.255.255.255');
    expect(r.usableHosts).toBe(4294967294);
  });

  it('menerima netmask sebagai pengganti prefix', () => {
    expect(calculateSubnet('192.168.1.10/255.255.255.0').prefix).toBe(24);
  });
});

describe('input tidak valid', () => {
  it.each([
    '192.168.1.10',
    '192.168.1.10/40',
    '999.1.1.1/24',
    'abc/24',
    '',
    '192.168.1/24',
    '192.168.01.1/24',
    '192.168.1.1/24/3',
    '192.168.1.1/-1',
  ])('menolak "%s"', (bad) => {
    expect(() => parseCidr(bad)).toThrow();
  });

  it('menolak non-string', () => {
    expect(() => parseCidr(null)).toThrow();
    expect(() => parseCidr(12345)).toThrow();
  });
});

describe('prefix dan netmask', () => {
  it.each([
    [0, '0.0.0.0'],
    [8, '255.0.0.0'],
    [16, '255.255.0.0'],
    [24, '255.255.255.0'],
    [26, '255.255.255.192'],
    [30, '255.255.255.252'],
    [32, '255.255.255.255'],
  ])('prefix %i <-> %s', (prefix, mask) => {
    expect(prefixToNetmask(prefix)).toBe(mask);
    expect(netmaskToPrefix(mask)).toBe(prefix);
  });

  it.each([-1, 33, 2.5, '24', null])('prefixToNetmask menolak %s', (bad) => {
    expect(() => prefixToNetmask(bad)).toThrow();
  });

  it('netmaskToPrefix menolak netmask tidak kontigu', () => {
    expect(() => netmaskToPrefix('255.0.255.0')).toThrow();
  });
});

describe('isIpInNetwork', () => {
  it('di dalam dan di luar jaringan', () => {
    expect(isIpInNetwork('192.168.1.50', '192.168.1.0/24')).toBe(true);
    expect(isIpInNetwork('192.168.2.50', '192.168.1.0/24')).toBe(false);
  });

  it('IP tidak valid', () => {
    expect(() => isIpInNetwork('300.1.1.1', '192.168.1.0/24')).toThrow();
  });
});

describe('splitNetwork', () => {
  it('membagi /24 menjadi empat /26', () => {
    expect(splitNetwork('192.168.1.0/24', 26)).toEqual([
      '192.168.1.0/26',
      '192.168.1.64/26',
      '192.168.1.128/26',
      '192.168.1.192/26',
    ]);
  });

  it.each([24, 20, 33])('menolak prefix baru %i', (p) => {
    expect(() => splitNetwork('192.168.1.0/24', p)).toThrow();
  });

  it('menolak pembagian yang terlalu besar', () => {
    expect(() => splitNetwork('10.0.0.0/8', 32)).toThrow();
  });
});

describe('konversi IP', () => {
  it('ipToInt dan intToIp bolak-balik', () => {
    expect(ipToInt('255.255.255.255')).toBe(4294967295);
    expect(intToIp(ipToInt('10.20.30.40'))).toBe('10.20.30.40');
  });
});
