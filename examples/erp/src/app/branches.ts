export const BRANCHES = [
  {
    id: "hn",
    share: 0.42,
    name: { vi: "Hà Nội", en: "Hanoi", ja: "ハノイ" },
    address: "Tòa nhà Mẫu A, tầng 3",
  },
  {
    id: "hcm",
    share: 0.38,
    name: { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City", ja: "ホーチミン市" },
    address: "Tòa nhà Mẫu B, tầng 5",
  },
  {
    id: "dn",
    share: 0.2,
    name: { vi: "Đà Nẵng", en: "Da Nang", ja: "ダナン" },
    address: "Tòa nhà Mẫu C, tầng 2",
  },
] as const

export const shareOf = (branch: string) =>
  BRANCHES.find(({ id }) => id === branch)?.share ?? 1
