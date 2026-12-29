import { calculateSubnet } from './subnet.js';

const labels = [
  ['netmask', 'Netmask'],
  ['wildcard', 'Wildcard'],
  ['network', 'Network'],
  ['broadcast', 'Broadcast'],
  ['firstHost', 'Host pertama'],
  ['lastHost', 'Host terakhir'],
  ['usableHosts', 'Jumlah host'],
];

const input = document.getElementById('cidr');
const out = document.getElementById('out');

function render() {
  out.textContent = '';
  try {
    const data = calculateSubnet(input.value);
    const table = document.createElement('table');
    for (const [key, label] of labels) {
      const row = table.insertRow();
      row.insertCell().textContent = label;
      row.insertCell().textContent = String(data[key]);
    }
    out.appendChild(table);
  } catch (err) {
    const p = document.createElement('p');
    p.className = 'err';
    p.textContent = err.message;
    out.appendChild(p);
  }
}

document.getElementById('go').addEventListener('click', render);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') render();
});
render();
