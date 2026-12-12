// Reproducible, site-wide social card; no external assets or font downloads.
const sharp = require('sharp');
const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
<rect width="1200" height="630" fill="#f6f5f0"/>
<path d="M80 440H390Q440 440 440 490H1120" fill="none" stroke="#1f6f59" stroke-width="18"/>
<path d="M80 520H390Q440 520 440 490H1120" fill="none" stroke="#d4a62b" stroke-width="18"/>
<g fill="#f6f5f0" stroke="#18372c" stroke-width="8"><circle cx="160" cy="440" r="17"/><circle cx="440" cy="490" r="24"/><circle cx="760" cy="490" r="17"/><circle cx="1040" cy="490" r="17"/></g>
<g font-family="Malgun Gothic, sans-serif" fill="#18372c"><text x="80" y="145" font-size="28" letter-spacing="5">편입 가이드</text><text x="76" y="280" font-size="92" font-weight="bold">환승안내소</text><text x="80" y="350" font-size="29">편입을 준비하며 묻게 되는 질문에 하나씩 답합니다.</text><text x="80" y="590" font-size="22">transferdesk.net</text></g></svg>`;
sharp(Buffer.from(svg)).png().toFile('public/transferdesk/share.png');
