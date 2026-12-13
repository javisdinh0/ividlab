export const toolsData = [
  {
    id: 'peb-member-tekla',
    title: {
      vi: 'PEB Member - Dựng Cấu Kiện PEB Cho Tekla',
      en: 'PEB Member - Modeling PEB Members for Tekla'
    },
    category: 'Tekla Plugin',
    tag: 'Tekla Automation',
    description: {
      vi: 'Plugin dựng cột, kèo, dầm tổ hợp thay đổi tiết diện nhà xưởng tiền chế trong Tekla Structures 2016 – 2024 (cài đặt được trên 2025, 2026): bảng kiểu Excel, xem trước 3D, vẽ và cập nhật hàng loạt. Miễn phí, kích hoạt tại active.ividlab.com, mỗi key 180 ngày.',
      en: 'Tekla Structures 2016 – 2024 plugin (also installs on 2025 and 2026) for modeling tapered built-up PEB columns, rafters and beams: Excel-like table, 3D preview, one-click batch draw and update. Free, activated at active.ividlab.com, 180 days per key.'
    },
    status: 'Release',
    license: 'free',
    link: '/tekla/peb-member/gioi-thieu-peb-member.html',
    featured: true
  },
  {
    id: 'anti-sag-2v-cross-tekla',
    title: {
      vi: '2V Purlin Bracing (CC4) - Giằng Chéo Xà Gồ Cho Tekla',
      en: '2V Purlin Bracing (CC4) - X Bracing for Purlins in Tekla'
    },
    category: 'Tekla Plugin',
    tag: 'Tekla Component',
    description: {
      vi: 'Component Tekla dựng giằng chéo chữ X giữa các xà gồ: hai thanh V thép góc, klip và bu-lông chỉ với một lần chọn xà gồ. Tekla 2016 – 2026.',
      en: 'Tekla component that builds X bracing between purlins: two angle diagonals, clips and bolts from a single purlin pick. Tekla 2016 – 2026.'
    },
    status: 'Release',
    license: 'free',
    link: '/tekla/component/anti-sag-2v-cross.html',
    featured: true
  },
  {
    id: 'quick-block-creator-bb',
    title: {
      vi: 'Quick Block - Tạo Block Nhanh (BB)',
      en: 'Quick Block - Fast Block Creation (BB)'
    },
    category: 'AutoCAD Lisp',
    tag: 'CAD Automation',
    description: {
      vi: 'Lisp tạo block siêu tốc không qua hộp thoại, hỗ trợ tự động đặt tên theo chuỗi ngày giờ thời gian thực YYYYMMDD_HHMMSS và đặt tên chứa dấu cách.',
      en: 'Ultra-fast AutoLISP block creation without dialog boxes, featuring automated real-time YYYYMMDD_HHMMSS timestamp naming and space-inclusive naming support.'
    },
    status: 'Release',
    license: 'free',
    link: '/autocad/autolisp/autolisp-quick-block-bb.html',
    featured: true
  },
  {
    id: 'merge-hatch-mh',
    title: {
      vi: 'Merge Hatch - Gộp Vùng Hatch (MH)',
      en: 'Merge Hatch - Merge Hatch Areas (MH)'
    },
    category: 'AutoCAD Lisp',
    tag: 'CAD Automation',
    description: {
      vi: 'Lisp tự động nối gộp nhiều vùng Hatch rời rạc thành một đối tượng Hatch duy nhất nhanh chóng trong tích tắc mà không cần định nghĩa lại ranh giới.',
      en: 'AutoLISP tool to seamlessly merge multiple fragmented hatches into a single unified hatch object directly on your drawing without redefining boundaries.'
    },
    status: 'Release',
    license: 'free',
    link: '/autocad/autolisp/autolisp-merge-hatch-mh.html',
    featured: true
  },
  {
    id: 'xbc-explode-clipped-block',
    title: {
      vi: 'XBC - Explode Block Đã XClip',
      en: 'XBC - Explode XClipped Blocks'
    },
    category: 'AutoCAD Tool',
    tag: 'CAD Automation',
    description: {
      vi: 'Phá (explode) block đã XClip mà vẫn giữ nguyên phạm vi cắt: cắt hình theo biên clip rồi mới explode, cho cả một block hoặc toàn bản vẽ (XBC, XBCC, XBCA, XBCCA, XBCI).',
      en: 'Explode an XClipped block while keeping the clipped area: geometry is trimmed to the clip boundary first, for one block or a whole drawing (XBC, XBCC, XBCA, XBCCA, XBCI).'
    },
    status: 'Release',
    license: 'free',
    link: '/autocad/autolisp/autolisp-xbc-explode-clipped-block.html',
    featured: true
  },
  {
    id: 'layiso-layer-manager',
    title: {
      vi: 'Layiso Layer Manager Suite',
      en: 'Layiso Layer Manager Suite'
    },
    category: 'AutoCAD Lisp',
    tag: 'CAD Automation',
    description: {
      vi: 'Bộ 10 phím tắt quản lý Layer và Linetype siêu tốc (L1, L2, L3, TS0, LS...) giúp cô lập, bật/tắt lớp và đồng bộ thuộc tính ByLayer nháy mắt.',
      en: 'Ultra-fast Layer and Linetype management shortcut suite (L1, L2, L3, TS0, LS) for isolating, toggling visibility, and shifting ByLayer properties instantly.'
    },
    status: 'Release',
    license: 'free',
    link: '/autocad/autolisp/autolisp-layiso-layer-manager.html',
    featured: true
  },
  {
    id: 'draw-purlin-lisp',
    title: {
      vi: 'DrawPurlin Lisp (VEXAGO)',
      en: 'DrawPurlin Lisp (VEXAGO)'
    },
    category: 'AutoCAD Lisp',
    tag: 'CAD Automation',
    description: {
      vi: 'Lisp tự động vẽ tiết diện xà gồ C và Z cán nguội chuẩn xác góc bo R2T-R3T, lưu thông số Cache và gập mép Z chuẩn ra ngoài.',
      en: 'AutoLISP tool to automatically generate cold-formed C and Z purlin profiles with precise R2T-R3T fillets and cached parameters.'
    },
    status: 'Release',
    license: 'free',
    link: '/autocad/autolisp/autocad-lisp-vexago.html',
    featured: true
  }
];
