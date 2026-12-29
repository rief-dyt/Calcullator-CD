// Logika kalkulator subnet IPv4 (tanpa dependensi, jalan di browser dan Node).

const OCTET = /^(0|[1-9]\d{0,2})$/;

export function ipToInt(ip) {
  if (typeof ip !== 'string') throw new Error('IP harus berupa teks');
  const parts = ip.trim().split('.');
  if (parts.length !== 4 || !parts.every((p) => OCTET.test(p) && Number(p) <= 255)) {
    throw new Error(`Alamat IP tidak valid: ${ip}`);
  }
  return parts.reduce((acc, p) => acc * 256 + Number(p), 0);
}

export function intToIp(n) {
  return [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join('.');
}

export function prefixToMask(prefix) {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new Error('Prefix harus bilangan bulat 0-32');
  }
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function prefixToNetmask(prefix) {
  return intToIp(prefixToMask(prefix));
}

export function netmaskToPrefix(netmask) {
  let n;
  try {
    n = ipToInt(netmask);
  } catch {
    throw new Error(`Netmask tidak valid: ${netmask}`);
  }
  const inverted = (~n) >>> 0;
  if ((inverted & (inverted + 1)) !== 0) {
    throw new Error(`Netmask tidak valid: ${netmask}`);
  }
  let prefix = 0;
  for (let bit = 31; bit >= 0 && ((n >>> bit) & 1) === 1; bit--) prefix++;
  return prefix;
}

export function parseCidr(cidr) {
  if (typeof cidr !== 'string' || !cidr.includes('/')) {
    throw new Error('Format harus IP/prefix, contoh 192.168.1.10/24');
  }
  const [ipPart, prefixPart, ...rest] = cidr.trim().split('/');
  if (rest.length > 0) throw new Error(`Alamat tidak valid: ${cidr}`);
  const ip = ipToInt(ipPart);
  let prefix;
  if (prefixPart.includes('.')) {
    prefix = netmaskToPrefix(prefixPart);
  } else if (/^\d{1,2}$/.test(prefixPart)) {
    prefix = Number(prefixPart);
  } else {
    throw new Error(`Prefix tidak valid: ${prefixPart}`);
  }
  prefixToMask(prefix); // validasi 0-32
  return { ip, prefix };
}

export function calculateSubnet(cidr) {
  const { ip, prefix } = parseCidr(cidr);
  const mask = prefixToMask(prefix);
  const network = (ip & mask) >>> 0;
  const wildcard = (~mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const total = 2 ** (32 - prefix);

  let usable;
  let first;
  let last;
  if (prefix === 32) {
    usable = 1;
    first = last = network;
  } else if (prefix === 31) {
    usable = 2;
    first = network;
    last = broadcast;
  } else {
    usable = total - 1;
    first = network + 1;
    last = broadcast - 1;
  }

  return {
    ip: intToIp(ip),
    prefix,
    netmask: intToIp(mask),
    wildcard: intToIp(wildcard),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost: intToIp(first),
    lastHost: intToIp(last),
    totalAddresses: total,
    usableHosts: usable,
  };
}

export function isIpInNetwork(ip, cidr) {
  const address = ipToInt(ip);
  const { ip: base, prefix } = parseCidr(cidr);
  const mask = prefixToMask(prefix);
  return ((address & mask) >>> 0) === ((base & mask) >>> 0);
}

export function splitNetwork(cidr, newPrefix, limit = 1024) {
  const { ip, prefix } = parseCidr(cidr);
  if (!Number.isInteger(newPrefix) || newPrefix <= prefix || newPrefix > 32) {
    throw new Error('Prefix baru harus lebih besar dari prefix awal dan maksimal 32');
  }
  const count = 2 ** (newPrefix - prefix);
  if (count > limit) throw new Error(`Terlalu banyak subnet (maksimal ${limit})`);
  const network = (ip & prefixToMask(prefix)) >>> 0;
  const size = 2 ** (32 - newPrefix);
  return Array.from({ length: count }, (_, i) => `${intToIp(network + i * size)}/${newPrefix}`);
}
