export const PET_TYPES = ["小型犬", "中大型犬", "猫咪", "幼宠", "老年宠"] as const;

export const QUICK_PET_TYPES = ["小型犬", "中大型犬", "猫咪", "幼宠"] as const;

export const SERVICE_TYPES = [
  "基础香氛洗护",
  "美容精修套餐",
  "皮毛舒缓调理",
  "老年宠舒缓护理",
  "到店后再确认"
] as const;

export const QUICK_SERVICE_TYPES = [
  "基础香氛洗护",
  "美容精修套餐",
  "皮毛舒缓调理",
  "老年宠舒缓护理"
] as const;

export const VISIT_TIMES = [
  "今天 14:00 - 16:00",
  "今天 16:00 - 18:00",
  "明天 10:00 - 12:00",
  "明天 14:00 - 16:00",
  "周末再沟通"
] as const;

export const BOOKING_STATUSES = [
  "new",
  "contacted",
  "completed",
  "canceled"
] as const;

export const BOOKING_STATUS_LABELS = {
  new: "新预约",
  contacted: "已联系",
  completed: "已完成",
  canceled: "已取消"
} as const;
