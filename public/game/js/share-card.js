/**
 * GrokSight Animal Match — Share score card (image + X text)
 */

const ShareCard = (() => {
  const W = 1200;
  const H = 630;
  const SITE_URL = 'https://groksight.com';

  const FARM_ANIMALS = ['🐄', '🐕', '🐈', '🐷', '🐔', '🐑', '🐴', '🦆', '🐰', '🐸'];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawAnimalsRow(ctx, y) {
    FARM_ANIMALS.forEach((emoji, i) => {
      ctx.font = '36px system-ui, sans-serif';
      ctx.fillText(emoji, 90 + i * 52, y);
    });
  }

  function generateImage(data) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#87CEEB');
    sky.addColorStop(0.55, '#B8E4F9');
    sky.addColorStop(0.55, '#7EC850');
    sky.addColorStop(1, '#5BA83A');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.beginPath();
    ctx.arc(W - 120, 100, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD93D';
    ctx.fill();

    roundRect(ctx, 60, 150, W - 120, 400, 28);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.strokeStyle = '#5BA83A';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#2D3436';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText('Grok', 90, 100);
    ctx.fillStyle = '#5BA83A';
    ctx.fillText('Sight', 220, 100);
    ctx.fillStyle = '#FF8C42';
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText('ANIMAL MATCH', 90, 135);

    ctx.fillStyle = 'rgba(45, 52, 54, 0.5)';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('groksight.com', W - 220, 100);

    ctx.font = '64px system-ui, sans-serif';
    ctx.fillText(data.emoji || '🐄', 90, 280);

    ctx.fillStyle = '#5BA83A';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(data.title || 'Farm Victory!', 170, 255);

    ctx.fillStyle = '#636E72';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`${data.rankLabel || 'GOOD'} · ${data.levelLabel || ''}`, 170, 292);

    ctx.fillStyle = '#FF8C42';
    ctx.font = 'bold 88px system-ui, sans-serif';
    ctx.fillText(data.score.toLocaleString(), 90, 400);

    ctx.fillStyle = '#636E72';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('SCORE', 90, 430);

    const stats = [
      `${data.moves} moves`,
      `Animal Streak ×${data.animalStreak}`,
    ];
    ctx.fillStyle = '#2D3436';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(stats.join('  ·  '), 90, 490);

    ctx.fillStyle = '#5BA83A';
    ctx.font = 'bold 22px system-ui, sans-serif';
    const animalsLabel = `🐾 ${data.animalsMet}/${data.animalsTotal} animals discovered`;
    ctx.fillText(animalsLabel, 90, 530);

    drawAnimalsRow(ctx, 575);

    ctx.fillStyle = 'rgba(45, 52, 54, 0.5)';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Made with Grok · Play at groksight.com 🌾', 90, 610);

    return canvas;
  }

  function buildXText(data) {
    return [
      `🌾 GrokSight Animal Match — ${data.title}`,
      ``,
      `🏆 ${data.score.toLocaleString()} pts · ${data.moves} moves · ${data.rankLabel}`,
      `🐾 Animal Streak ×${data.animalStreak}`,
      `🐄 ${data.animalsMet}/${data.animalsTotal} animals discovered`,
      `🎮 ${data.levelLabel}`,
      ``,
      `Play at ${SITE_URL}`,
      `#GrokSight #AnimalMatch #MemoryGame`,
    ].join('\n');
  }

  async function share(data) {
    const text = buildXText(data);
    const canvas = generateImage(data);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], 'groksight-animal-match.png', { type: 'image/png' });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: 'GrokSight Animal Match',
          text,
          url: SITE_URL,
          files: [file],
        });
        return { method: 'share', text };
      } catch (err) {
        if (err.name === 'AbortError') return { method: 'cancelled' };
      }
    }

    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(SITE_URL)}`;
    window.open(xUrl, '_blank', 'noopener,noreferrer');

    try {
      await navigator.clipboard.writeText(text);
    } catch { /* ignore */ }

    const link = document.createElement('a');
    link.download = 'groksight-animal-match.png';
    link.href = canvas.toDataURL('image/png');
    link.click();

    return { method: 'x-intent', text };
  }

  return { share, buildXText, generateImage, SITE_URL };
})();