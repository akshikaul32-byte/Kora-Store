import type { Order } from "@/types/store";
import { estimateDelivery } from "@/lib/delivery";

function daysAgoIso(days: number, hour = 11): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 24, 0, 0);
  return d.toISOString();
}

export function createSeedOrders(): Order[] {
  const defs: Array<{
    code: string;
    daysAgo: number;
    status: Order["status"];
    paymentMethod: Order["paymentMethod"];
    name: string;
    email: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pin: string;
    items: Order["items"];
  }> = [
    {
      code: "KORA-2026-1001",
      daysAgo: 1,
      status: "Pending",
      paymentMethod: "upi",
      name: "Ananya Deshmukh",
      email: "ananya.d@example.in",
      phone: "9820112233",
      line1: "14 Pali Hill Road, Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      pin: "400050",
      items: [
        {
          productId: "handloom-wrap-coat",
          sku: "KRA-W-01",
          name: "Draped Handloom Wrap Coat",
          variantName: "Warm Oat",
          colorHex: "#D7CCB8",
          size: "S",
          quantity: 1,
          unitPrice: 5890,
          image: "/images/w1-front.jpg",
        },
        {
          productId: "asymmetric-poplin-tunic",
          sku: "KRA-W-03",
          name: "Asymmetric Poplin Tunic Shirt",
          variantName: "Crisp Ivory",
          colorHex: "#F5F3EE",
          size: "S",
          quantity: 1,
          unitPrice: 2990,
          image: "/images/w3-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1002",
      daysAgo: 2,
      status: "Pending",
      paymentMethod: "cod",
      name: "Rohan Kulkarni",
      email: "rohan.k@example.in",
      phone: "9845098450",
      line1: "42 12th Main, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pin: "560038",
      items: [
        {
          productId: "boxy-zip-hoodie",
          sku: "KRA-S-01",
          name: "320 GSM Boxy Zip Hoodie",
          variantName: "Washed Ash",
          colorHex: "#7D7B82",
          size: "L",
          quantity: 1,
          unitPrice: 4290,
          image: "/images/s1-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1003",
      daysAgo: 4,
      status: "Packed",
      paymentMethod: "card",
      name: "Meera Nair",
      email: "meera.nair@example.in",
      phone: "9910044556",
      line1: "B-18 Defence Colony",
      city: "New Delhi",
      state: "Delhi",
      pin: "110024",
      items: [
        {
          productId: "wide-leg-linen-pant",
          sku: "KRA-W-02",
          name: "Tailored Wide-Leg Linen Pant",
          variantName: "Ecru Stone",
          colorHex: "#DED8CA",
          size: "M",
          quantity: 1,
          unitPrice: 3490,
          image: "/images/w2-front.jpg",
        },
        {
          productId: "rib-knit-tank-dress",
          sku: "KRA-W-04",
          name: "Rib-Knit Sculpted Tank Dress",
          variantName: "Stone Taupe",
          colorHex: "#ABA197",
          size: "M",
          quantity: 1,
          unitPrice: 3290,
          image: "/images/w4-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1004",
      daysAgo: 6,
      status: "Shipped",
      paymentMethod: "upi",
      name: "Kabir Malhotra",
      email: "kabir.m@example.in",
      phone: "9811223344",
      line1: "704 Jubilee Enclave, Hitec City",
      city: "Hyderabad",
      state: "Telangana",
      pin: "500081",
      items: [
        {
          productId: "kora-linen-overshirt",
          sku: "KRA-M-01",
          name: "Kora Linen Overshirt",
          variantName: "Raw Ecru",
          colorHex: "#E8E2D5",
          size: "L",
          quantity: 1,
          unitPrice: 4490,
          image: "/images/m1-front.jpg",
        },
        {
          productId: "pleated-gurkha-trouser",
          sku: "KRA-M-02",
          name: "Pleated Twill Gurkha Trouser",
          variantName: "Charcoal",
          colorHex: "#333238",
          size: "32",
          quantity: 1,
          unitPrice: 3890,
          image: "/images/m2-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1005",
      daysAgo: 9,
      status: "Shipped",
      paymentMethod: "card",
      name: "Siddharth Menon",
      email: "sid.menon@example.in",
      phone: "9740055667",
      line1: "21 Boat Club Road, Adyar",
      city: "Chennai",
      state: "Tamil Nadu",
      pin: "600028",
      items: [
        {
          productId: "parachute-cargo-pant",
          sku: "KRA-S-02",
          name: "Garment-Dyed Parachute Cargo",
          variantName: "Mineral Olive",
          colorHex: "#666C5E",
          size: "M",
          quantity: 1,
          unitPrice: 3990,
          image: "/images/s2-front.jpg",
        },
        {
          productId: "pigment-panel-tee",
          sku: "KRA-S-04",
          name: "Pigment-Washed Panel Tee",
          variantName: "Bone / Stone",
          colorHex: "#D5CFC4",
          size: "M",
          quantity: 2,
          unitPrice: 2290,
          image: "/images/s4-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1006",
      daysAgo: 13,
      status: "Delivered",
      paymentMethod: "upi",
      name: "Priya Rathore",
      email: "priya.r@example.in",
      phone: "9829012345",
      line1: "C-44 C-Scheme, Prithviraj Road",
      city: "Jaipur",
      state: "Rajasthan",
      pin: "302001",
      items: [
        {
          productId: "raglan-work-jacket",
          sku: "KRA-S-03",
          name: "Heavyweight Raglan Work Jacket",
          variantName: "Faded Slate",
          colorHex: "#545B64",
          size: "M",
          quantity: 1,
          unitPrice: 4990,
          image: "/images/s3-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1007",
      daysAgo: 18,
      status: "Delivered",
      paymentMethod: "upi",
      name: "Vikramaditya Joshi",
      email: "vikram.j@example.in",
      phone: "9822098220",
      line1: "9 Prabhat Road, Deccan Gymkhana",
      city: "Pune",
      state: "Maharashtra",
      pin: "411004",
      items: [
        {
          productId: "supima-crew-tee",
          sku: "KRA-M-03",
          name: "Supima Structured Crew Tee",
          variantName: "Off-White",
          colorHex: "#F4F2EC",
          size: "M",
          quantity: 2,
          unitPrice: 1990,
          image: "/images/m3-front.jpg",
        },
        {
          productId: "poplin-camp-shirt",
          sku: "KRA-M-04",
          name: "Brushed Poplin Camp Collar Shirt",
          variantName: "Mist Blue",
          colorHex: "#8FA5BD",
          size: "M",
          quantity: 1,
          unitPrice: 2690,
          image: "/images/m4-front.jpg",
        },
      ],
    },
    {
      code: "KORA-2026-1008",
      daysAgo: 23,
      status: "Delivered",
      paymentMethod: "card",
      name: "Diya Chatterjee",
      email: "diya.c@example.in",
      phone: "9830066778",
      line1: "16 Hindustan Park, Gariahat",
      city: "Kolkata",
      state: "West Bengal",
      pin: "700029",
      items: [
        {
          productId: "kora-linen-overshirt",
          sku: "KRA-M-01",
          name: "Kora Linen Overshirt",
          variantName: "Raw Ecru",
          colorHex: "#E8E2D5",
          size: "M",
          quantity: 1,
          unitPrice: 4490,
          image: "/images/m1-front.jpg",
        },
      ],
    },
  ];

  return defs.map((def, idx) => {
    const createdAt = daysAgoIso(def.daysAgo, 10 + (idx % 6));
    const subtotal = def.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const estimate = estimateDelivery(def.pin, subtotal, new Date(createdAt))!;
    return {
      id: `seed-${idx + 1}`,
      orderCode: def.code,
      createdAt,
      updatedAt: createdAt,
      status: def.status,
      paymentMethod: def.paymentMethod,
      paymentRef: def.paymentMethod === "cod" ? undefined : `PRV-${def.code.slice(-4)}`,
      items: def.items,
      subtotal,
      shippingFee: estimate.shippingFee,
      total: subtotal + estimate.shippingFee,
      shippingAddress: {
        fullName: def.name,
        email: def.email,
        phone: def.phone,
        line1: def.line1,
        city: def.city,
        state: def.state,
        pinCode: def.pin,
      },
      deliveryEstimate: estimate,
      isSeeded: true,
    };
  });
}
