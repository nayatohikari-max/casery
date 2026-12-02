/**
 * Tư thế của thám tử trong cảnh hero (mục 5.2). Góc tính bằng độ, chiều kim
 * đồng hồ là dương, giống transform rotate() của SVG. Mỗi khớp xoay quanh
 * điểm nối với khớp cha: hông, gối, cổ chân, vai, khuỷu.
 */
export type LegPose = {
  /** Góc đùi quanh hông. */
  thigh: number;
  /** Co đùi theo chiều dài: 1 khi đứng, nhỏ hơn 1 khi ngồi (đùi chĩa về phía người xem). */
  thighScale: number;
  /** Góc cẳng chân quanh gối, so với đùi. */
  shin: number;
  /** Góc bàn chân quanh cổ chân, so với cẳng chân. */
  foot: number;
  /** Hướng mũi giày theo trục x của nhân vật: 1 là về phía trước, -1 là ngược lại. */
  toe: number;
};

export type ArmPose = {
  /** Góc cánh tay trên quanh vai. */
  upper: number;
  /** Góc cẳng tay quanh khuỷu, so với cánh tay trên. */
  fore: number;
};

export type Pose = {
  /** Vị trí hông trong khung 1200x900. */
  x: number;
  y: number;
  /** 1: quay sang phải, -1: quay sang trái. Giá trị ở giữa dùng khi đang quay người. */
  facing: number;
  /** Độ nghiêng thân quanh hông. */
  lean: number;
  head: number;
  legL: LegPose;
  legR: LegPose;
  armL: ArmPose;
  armR: ArmPose;
  /** Hai tay đan vào nhau dưới cằm (tư thế suy nghĩ). */
  clasp: boolean;
  /** Hướng nhìn của con ngươi, từ -1 đến 1 theo mỗi trục. */
  lookX: number;
  lookY: number;
};

/** Cuộn giấy vệ sinh trên tường phải. Dải giấy kéo ra (bước sau) bắt đầu ở TISSUE_ANCHOR. */
export const ROLL = { x: 1004, y: 622, r: 42 };
export const TISSUE_ANCHOR = { x: ROLL.x - 6, y: ROLL.y + ROLL.r };

/** Mặt sàn phía trước, nơi đế giày chạm đất. */
export const FLOOR_Y = 815;

export const BODY = {
  /** Phóng to cả nhân vật quanh hông. */
  scale: 1.12,
  hipOffset: 30,
  thighLength: 100,
  shinLength: 105,
  /** Từ cổ chân xuống đế giày. */
  footHeight: 28,
  /** Gót giày so với cổ chân, khi mũi giày hướng về phía trước. */
  heel: { x: -24, y: 22 },
  shoulder: { x: 74, y: -128 },
  upperArmLength: 126,
  forearmLength: 128,
};

/** Ngồi trên bồn cầu, hai khuỷu chống lên gối, tay đỡ cằm. */
const SEATED_THIGH = { angle: 45, scale: 0.65 };
const SEATED_SHIN = -50;

/** Chiều cao từ hông xuống đế giày ở tư thế ngồi, chưa nhân BODY.scale. */
const seatedDrop =
  Math.cos((SEATED_THIGH.angle * Math.PI) / 180) * BODY.thighLength * SEATED_THIGH.scale +
  Math.cos(((SEATED_THIGH.angle + SEATED_SHIN) * Math.PI) / 180) * BODY.shinLength +
  BODY.footHeight;

export const SEATED: Pose = {
  x: 600,
  y: FLOOR_Y - seatedDrop * BODY.scale,
  facing: 1,
  lean: 0,
  head: -3,
  legL: {
    thigh: SEATED_THIGH.angle,
    thighScale: SEATED_THIGH.scale,
    shin: SEATED_SHIN,
    foot: 5,
    toe: 1,
  },
  legR: {
    thigh: -SEATED_THIGH.angle,
    thighScale: SEATED_THIGH.scale,
    shin: -SEATED_SHIN,
    foot: -5,
    toe: -1,
  },
  armL: { upper: -6, fore: -149 },
  armR: { upper: 6, fore: 149 },
  clasp: true,
  lookX: 0.25,
  lookY: -1,
};
