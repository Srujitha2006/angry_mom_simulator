/* =====================================================
   ANGRY MOM SIMULATOR - Expressive Cartoon Characters
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Characters = (function () {
  const INK = "#23192d";

  function drawShadow(ctx, x, y, rx, ry, alpha = 0.25) {
    ctx.save();
    ctx.fillStyle = `rgba(28, 16, 38, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawBroom(ctx, x, y, angle, swing = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + swing);
    // Wooden handle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -34);
    ctx.stroke();

    ctx.strokeStyle = "#b97a45";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -34);
    ctx.stroke();

    // Bristles
    ctx.fillStyle = "#f3c14b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, -30);
    ctx.lineTo(6, -30);
    ctx.lineTo(13, -49);
    ctx.lineTo(-13, -49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red band
    ctx.fillStyle = "#e63946";
    ctx.fillRect(-7, -33, 14, 5);
    ctx.restore();
  }

  function drawSlipper(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#ff4f87";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Strap
    ctx.fillStyle = "#fff1f5";
    ctx.beginPath();
    ctx.roundRect(-8, -6, 16, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawAngerVein(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "#e01e37";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(4, 2);
      ctx.quadraticCurveTo(2, 2, 2, 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* =====================================================
     MOTHER RENDERER
     ===================================================== */
  function drawMom(ctx, mom, time, anger) {
    if (mom.state === "AWAY") return;

    const moving = mom.speed > 10;
    const walkCycle = moving ? time * (8 + mom.speed * 0.03) : time * 2;
    const bob = moving ? Math.abs(Math.sin(walkCycle)) * 5 : Math.sin(walkCycle) * 1.5;
    const legSwing = moving ? Math.sin(walkCycle) * 8 : 0;
    const faceDir = mom.facingX >= 0 ? 1 : -1;

    ctx.save();
    ctx.translate(mom.x, mom.y);

    // Furious crimson ground aura
    if (anger >= 75) {
      const pulse = 1 + Math.sin(time * 14) * 0.14;
      const grad = ctx.createRadialGradient(0, -4, 6, 0, -4, 42 * pulse);
      grad.addColorStop(0, "rgba(255, 45, 65, 0.45)");
      grad.addColorStop(1, "rgba(255, 45, 65, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -4, 42 * pulse, 0, Math.PI * 2);
      ctx.fill();
    } else if (anger >= 50) {
      ctx.fillStyle = `rgba(255, 80, 60, ${0.14 + Math.sin(time * 8) * 0.06})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, 28, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawShadow(ctx, 0, 6, 22, 10, 0.28);

    // Squash & tilt while chasing or lecturing
    let tilt = 0;
    if (mom.state === "CHASE") {
      tilt = Math.sin(walkCycle) * 0.08 + faceDir * 0.08;
    } else if (mom.state === "LECTURE") {
      tilt = Math.sin(time * 6) * 0.05;
    }
    ctx.translate(0, -bob);
    ctx.rotate(tilt);

    // Feet / Pink House Slippers
    ctx.fillStyle = "#ff6b9d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(-8, 6 + legSwing * 0.5, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(8, 6 - legSwing * 0.5, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dress body (bright purple/berry cartoon dress)
    const dressColor = anger >= 75 ? "#c9184a" : (anger >= 50 ? "#a4133c" : "#8b3d88");
    ctx.fillStyle = dressColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-13, -18);
    ctx.lineTo(13, -18);
    ctx.lineTo(19, 6);
    ctx.lineTo(-19, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floral apron (cream white)
    ctx.fillStyle = "#fff9f0";
    ctx.beginPath();
    ctx.moveTo(-9, -15);
    ctx.lineTo(9, -15);
    ctx.lineTo(11, 5);
    ctx.lineTo(-11, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Little apron polka dots
    ctx.fillStyle = "#ff8fa3";
    ctx.beginPath();
    ctx.arc(-4, -5, 2.2, 0, Math.PI * 2);
    ctx.arc(4, -2, 2.2, 0, Math.PI * 2);
    ctx.arc(0, -10, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Arms based on state!
    const isHandsOnHips = mom.state === "LECTURE" && mom.pose === "hips";
    const isPointing = mom.state === "LECTURE" && mom.pose === "point";
    const isPhone = mom.state === "PHONE";
    const useBroom = (mom.state === "CHASE" && anger >= 50) || mom.prop === "broom";
    const useSlipper = (mom.state === "CHASE" && anger >= 25 && anger < 50) || mom.prop === "slipper";

    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillStyle = "#ffcfab";

    if (isHandsOnHips) {
      // Left arm bent on hip
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-24, -6);
      ctx.lineTo(-15, 0);
      ctx.stroke();
      // Right arm bent on hip
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(24, -6);
      ctx.lineTo(15, 0);
      ctx.stroke();
    } else if (isPointing) {
      // Left hand on hip
      ctx.beginPath();
      ctx.moveTo(-12 * faceDir, -14);
      ctx.lineTo(-22 * faceDir, -6);
      ctx.lineTo(-14 * faceDir, -1);
      ctx.stroke();
      // Right hand pointing aggressively toward son!
      const pX = 28 * faceDir;
      const pY = -14 + Math.sin(time * 18) * 3;
      ctx.beginPath();
      ctx.moveTo(11 * faceDir, -14);
      ctx.lineTo(pX, pY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pX, pY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isPhone) {
      // Holding ringing phone to ear
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(22, -26);
      ctx.stroke();
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.roundRect(17, -37, 10, 16, 3);
      ctx.fill();
      ctx.stroke();
      // Sound ring ripples
      ctx.strokeStyle = "#2d9cdb";
      ctx.lineWidth = 2;
      const r = 8 + (time * 24) % 12;
      ctx.beginPath();
      ctx.arc(27, -34, r, -0.7, 0.7);
      ctx.stroke();
    } else if (useBroom) {
      const swing = Math.sin(time * (anger >= 75 ? 18 : 12)) * 0.48;
      // Left arm raised
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-18, -26);
      ctx.stroke();
      // Right arm holding broom overhead!
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(20, -24 + Math.sin(time * 12) * 3);
      ctx.stroke();
      drawBroom(ctx, 21, -22, faceDir * 0.35, swing * faceDir);
    } else if (useSlipper) {
      const wave = Math.sin(time * 14) * 0.55;
      // Left pumping arm
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-20, -6 + Math.sin(walkCycle) * 5);
      ctx.stroke();
      // Right arm waving pink slipper high!
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(22, -28);
      ctx.stroke();
      drawSlipper(ctx, 24, -36, wave + 0.3);
    } else {
      // Normal walking swing
      const a = Math.sin(walkCycle) * 6;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.lineTo(-18, -3 + a);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, -14);
      ctx.lineTo(18, -3 - a);
      ctx.stroke();
    }

    // HEAD
    ctx.translate(0, -32);
    // Hair back + Bun
    ctx.fillStyle = "#3d2314";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -18, 9.5, 0, Math.PI * 2); // Bun
    ctx.fill();
    ctx.stroke();
    // Hair curler / pin in bun
    ctx.fillStyle = "#ff4d6d";
    ctx.fillRect(-10, -20, 20, 4);

    // Face skin (flushes bright red at high anger!)
    const skinColor = anger >= 75 ? "#ff9999" : (anger >= 50 ? "#ffb3a7" : "#ffd2b3");
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair bangs
    ctx.fillStyle = "#3d2314";
    ctx.beginPath();
    ctx.arc(0, -3, 17.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blushing angry cheeks
    if (anger >= 25) {
      ctx.fillStyle = anger >= 75 ? "rgba(255,0,30,0.45)" : "rgba(255,70,90,0.28)";
      ctx.beginPath();
      ctx.ellipse(-9, 4, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.ellipse(9, 4, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes & eyebrows
    const lookX = faceDir * 2;
    const isConfused = mom.state === "CONFUSED";
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, -1, 4.5, anger >= 75 ? 5.2 : 4.2, 0, 0, Math.PI * 2);
    ctx.ellipse(6, -1, 4.5, anger >= 75 ? 5.2 : 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupils
    ctx.fillStyle = anger >= 75 ? "#b80f2b" : INK;
    ctx.beginPath();
    ctx.arc(-6 + lookX, -1, anger >= 75 ? 2 : 2.2, 0, Math.PI * 2);
    ctx.arc(6 + lookX, -1, anger >= 75 ? 2 : 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows based on anger
    ctx.strokeStyle = "#2b160c";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    if (isConfused) {
      ctx.beginPath();
      ctx.moveTo(-10, -7);
      ctx.lineTo(-2, -9);
      ctx.moveTo(2, -5);
      ctx.lineTo(10, -9);
      ctx.stroke();
    } else if (anger >= 25) {
      const slant = anger >= 75 ? 5 : (anger >= 50 ? 4 : 2.8);
      ctx.beginPath();
      ctx.moveTo(-11, -8 - slant * 0.4);
      ctx.lineTo(-2, -5 + slant * 0.6);
      ctx.moveTo(11, -8 - slant * 0.4);
      ctx.lineTo(2, -5 + slant * 0.6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-10, -7);
      ctx.lineTo(-3, -7.5);
      ctx.moveTo(3, -7.5);
      ctx.lineTo(10, -7);
      ctx.stroke();
    }

    // Mouth
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    if (isPhone) {
      // Happy gossiping smile
      ctx.beginPath();
      ctx.arc(0, 6, 4.5, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else if (anger >= 50 || mom.state === "CHASE") {
      // Big yelling cartoon mouth!
      ctx.fillStyle = "#5c0011";
      ctx.beginPath();
      ctx.ellipse(0, 7.5, anger >= 75 ? 7 : 5.5, anger >= 75 ? 5.5 : 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Teeth strip
      ctx.fillStyle = "#fff";
      ctx.fillRect(-4, 4, 8, 2.5);
    } else if (anger >= 25 || mom.state === "LECTURE") {
      // Stern frown
      ctx.beginPath();
      ctx.arc(0, 10, 5, Math.PI + 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
    } else {
      // Pleasant smile
      ctx.beginPath();
      ctx.arc(0, 4.5, 5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Popping forehead anger vein!
    if (anger >= 50) {
      const s = anger >= 75 ? 1.15 + Math.sin(time * 16) * 0.22 : 0.85;
      drawAngerVein(ctx, 13, -12, s);
    }

    // Ear steam jets in Furious mode!
    if (anger >= 75) {
      for (let side of [-1, 1]) {
        const puff = (time * 3 + (side === 1 ? 0.5 : 0)) % 1;
        ctx.fillStyle = `rgba(255, 255, 255, ${1 - puff})`;
        ctx.beginPath();
        ctx.arc(side * (18 + puff * 18), -4 - puff * 14, 4 + puff * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating status symbol (? / ! / 📞)
    if (isConfused) {
      ctx.font = "900 22px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffb703";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.strokeText("?", 0, -34 + Math.sin(time * 8) * 3);
      ctx.fillText("?", 0, -34 + Math.sin(time * 8) * 3);
    } else if (mom.state === "CHASE" && mom.alertTimer > 0) {
      ctx.font = "900 28px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff2e44";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 5;
      ctx.strokeText("!", 0, -36);
      ctx.fillText("!", 0, -36);
    } else if (isPhone) {
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("📞", 0, -34 + Math.sin(time * 10) * 2);
    }

    ctx.restore();
  }

  /* =====================================================
     SON RENDERER
     ===================================================== */
  function drawSon(ctx, son, time, beingChased) {
    // If hidden inside a wardrobe/bush/curtain, draw peeking cartoon eyes!
    if (son.hiddenSpot) {
      ctx.save();
      ctx.translate(son.hiddenSpot.x, son.hiddenSpot.y);
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      const blink = (time % 3.2) > 3.05;
      if (!blink) {
        ctx.beginPath();
        ctx.ellipse(-6, 0, 5, 4.5, 0, 0, Math.PI * 2);
        ctx.ellipse(6, 0, 5, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const look = Math.sin(time * 2.5) * 1.8;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(-6 + look, 0, 2.2, 0, Math.PI * 2);
        ctx.arc(6 + look, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "900 11px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.strokeText("HIDING", 0, -14);
      ctx.fillText("HIDING", 0, -14);
      ctx.restore();
      return;
    }

    const moving = son.speed > 10;
    const isDancing = son.activity === "dance";
    const isSleeping = son.activity === "sleep";
    const isGaming = son.activity === "games";
    const isTV = son.activity === "tv";
    const isSnacking = son.activity === "snacks";
    const isStunned = son.stunTimer > 0;
    const isWorking = son.workingTimer > 0;
    const faceDir = son.facingX >= 0 ? 1 : -1;

    const freq = son.sprinting ? 16 : 11;
    const walkCycle = moving ? time * freq : time * 2.5;
    const bob = isDancing
      ? Math.abs(Math.sin(time * 12)) * 7
      : (moving ? Math.abs(Math.sin(walkCycle)) * (son.sprinting ? 6 : 4) : Math.sin(time * 3) * 1.2);
    const legSwing = moving ? Math.sin(walkCycle) * (son.sprinting ? 10 : 7) : 0;

    ctx.save();
    ctx.translate(son.x, son.y);
    drawShadow(ctx, 0, 6, 19, 9, 0.25);

    if (isSleeping) {
      // Cute curled-up sleeping pose with floating Zzz
      ctx.translate(0, -4);
      ctx.fillStyle = "#2b93e6";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 12, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = "#ffdbb5";
      ctx.beginPath();
      ctx.arc(10, -4, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Closed eyes
      ctx.beginPath();
      ctx.moveTo(6, -5); ctx.lineTo(11, -5);
      ctx.moveTo(13, -5); ctx.lineTo(17, -5);
      ctx.stroke();
      // Spiky hair
      ctx.fillStyle = "#2d1e2f";
      ctx.beginPath();
      ctx.arc(9, -11, 10, Math.PI, Math.PI * 2);
      ctx.fill();
      // Floating Zzz
      for (let i = 0; i < 3; i++) {
        const zt = (time * 0.9 + i * 0.33) % 1;
        ctx.globalAlpha = 1 - zt;
        ctx.font = `900 ${11 + zt * 8}px 'Trebuchet MS', sans-serif`;
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.strokeText("Z", 16 + zt * 20, -18 - zt * 28);
        ctx.fillText("Z", 16 + zt * 20, -18 - zt * 28);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }

    ctx.translate(0, -bob);
    if (isDancing) {
      ctx.rotate(Math.sin(time * 10) * 0.18);
    } else if (isStunned) {
      ctx.rotate(Math.sin(time * 22) * 0.22);
    } else if (moving && son.sprinting) {
      ctx.rotate(faceDir * 0.12);
    }

    // Sneakers
    ctx.fillStyle = "#ff4d4d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(-7, 6 + legSwing * 0.5, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, 6 - legSwing * 0.5, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shorts
    ctx.fillStyle = "#2b4570";
    ctx.beginPath();
    ctx.roundRect(-11, -3, 22, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Bright turquoise-yellow striped hoodie/t-shirt
    ctx.fillStyle = "#28b8d5";
    ctx.beginPath();
    ctx.roundRect(-12, -20, 24, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd24c";
    ctx.fillRect(-11, -11, 22, 5);

    // Arms
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    if (isDancing) {
      const wave = Math.sin(time * 12) * 10;
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.lineTo(-22, -26 + wave);
      ctx.moveTo(12, -16);
      ctx.lineTo(22, -26 - wave);
      ctx.stroke();
    } else if (beingChased && moving) {
      // Panicked flailing arms!
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.lineTo(-22, -24 + Math.sin(time * 24) * 6);
      ctx.moveTo(12, -16);
      ctx.lineTo(22, -24 - Math.sin(time * 24) * 6);
      ctx.stroke();
    } else if (isGaming) {
      // Holding glowing controller
      ctx.beginPath();
      ctx.moveTo(-12, -14); ctx.lineTo(-5, -10);
      ctx.moveTo(12, -14); ctx.lineTo(5, -10);
      ctx.stroke();
      ctx.fillStyle = "#333";
      ctx.beginPath();
      ctx.roundRect(-8, -12, 16, 7, 3);
      ctx.fill();
      ctx.stroke();
    } else if (isWorking) {
      const scrub = Math.sin(time * 18) * 6;
      ctx.beginPath();
      ctx.moveTo(-12, -14); ctx.lineTo(-17 + scrub, -6);
      ctx.moveTo(12, -14); ctx.lineTo(17 + scrub, -6);
      ctx.stroke();
    } else {
      const swing = Math.sin(walkCycle) * 5;
      ctx.beginPath();
      ctx.moveTo(-12, -15); ctx.lineTo(-17, -5 + swing);
      ctx.moveTo(12, -15); ctx.lineTo(17, -5 - swing);
      ctx.stroke();
    }

    // Carried item visual prop!
    if (son.carrying) {
      ctx.save();
      ctx.translate(16 * faceDir, -14);
      if (son.carrying === "broom") {
        drawBroom(ctx, 2, 2, 0.25, isWorking ? Math.sin(time * 18) * 0.45 : 0);
      } else if (son.carrying === "watering_can") {
        ctx.fillStyle = "#3ec1d3";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -6, 15, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(7, -2); ctx.lineTo(14, -7);
        ctx.stroke();
      } else if (son.carrying === "garbage") {
        ctx.fillStyle = "#343a40";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (son.carrying === "dishes") {
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(0, -i * 4, 10, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (son.carrying === "clothes") {
        ctx.fillStyle = "#ff8fab";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-9, -6, 18, 12, 4);
        ctx.fill();
        ctx.stroke();
      } else if (son.carrying === "book") {
        ctx.fillStyle = "#5f6caf";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.fillRect(-7, -8, 14, 16);
        ctx.strokeRect(-7, -8, 14, 16);
      } else if (son.carrying === "toy") {
        ctx.fillStyle = "#ffbe0b";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (son.carrying === "mess") {
        ctx.fillStyle = "#a8dadc";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-7, -6, 14, 12, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Snack cookie in hand while munching!
    if (isSnacking) {
      ctx.fillStyle = "#d99b52";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(14 * faceDir, -22 + Math.sin(time * 16) * 3, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // HEAD
    ctx.translate(0, -31);
    ctx.fillStyle = "#ffdbb5";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spiky mischievous cartoon hair
    ctx.fillStyle = "#2d1e2f";
    ctx.beginPath();
    ctx.moveTo(-15, -3);
    ctx.lineTo(-17, -13);
    ctx.lineTo(-9, -11);
    ctx.lineTo(-5, -21);
    ctx.lineTo(2, -13);
    ctx.lineTo(9, -20);
    ctx.lineTo(12, -11);
    ctx.lineTo(17, -12);
    ctx.lineTo(14, -2);
    ctx.arc(0, -3, 15, -0.05, Math.PI + 0.05, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes
    const lookX = faceDir * 2;
    const scared = beingChased || isStunned;
    const blinking = !scared && (time % 3.6) > 3.45;
    if (blinking) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-8, -1); ctx.lineTo(-2, -1);
      ctx.moveTo(2, -1); ctx.lineTo(8, -1);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-5.5, -1, 4.2, scared ? 5.2 : 4, 0, 0, Math.PI * 2);
      ctx.ellipse(5.5, -1, 4.2, scared ? 5.2 : 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-5.5 + lookX, -1, scared ? 1.8 : 2.1, 0, Math.PI * 2);
      ctx.arc(5.5 + lookX, -1, scared ? 1.8 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mouth expression
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    if (isStunned) {
      ctx.beginPath();
      ctx.arc(0, 8, 4, 0, Math.PI * 2);
      ctx.stroke();
    } else if (scared) {
      // Panicked open "O" mouth
      ctx.fillStyle = "#8a1c36";
      ctx.beginPath();
      ctx.ellipse(0, 7.5, 4.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isSnacking) {
      // Munching smile
      ctx.fillStyle = "#5c2a00";
      ctx.beginPath();
      ctx.ellipse(0, 6.5, 4.5, 3 + Math.abs(Math.sin(time * 16)) * 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (isDancing || isGaming || isTV) {
      // Huge mischievous grin!
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(0, 4.5, 6, 0.1, Math.PI - 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Cheeky smirk
      ctx.beginPath();
      ctx.arc(0, 4.5, 5, 0.25, Math.PI - 0.35);
      ctx.stroke();
    }

    // Sweat drop while chased or sprinting
    if (beingChased || (son.sprinting && moving)) {
      ctx.fillStyle = "#4fc3f7";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      const sy = -8 + (time * 24) % 10;
      ctx.beginPath();
      ctx.moveTo(15, sy - 5);
      ctx.quadraticCurveTo(20, sy + 2, 15, sy + 5);
      ctx.quadraticCurveTo(10, sy + 2, 15, sy - 5);
      ctx.fill();
      ctx.stroke();
    }

    // Dizzy stars when caught!
    if (isStunned) {
      for (let i = 0; i < 3; i++) {
        const a = time * 8 + i * (Math.PI * 2 / 3);
        ctx.font = "14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⭐", Math.cos(a) * 18, -22 + Math.sin(a) * 6);
      }
    }

    // Dancing musical notes!
    if (isDancing) {
      for (let i = 0; i < 2; i++) {
        const nt = (time * 1.4 + i * 0.5) % 1;
        ctx.globalAlpha = 1 - nt;
        ctx.font = "900 18px sans-serif";
        ctx.fillStyle = i === 0 ? "#ff4d6d" : "#7a5af8";
        ctx.fillText(i === 0 ? "♪" : "♫", (i === 0 ? -20 : 18) + Math.sin(time * 8 + i) * 5, -20 - nt * 24);
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  return { drawMom, drawSon };
})();
