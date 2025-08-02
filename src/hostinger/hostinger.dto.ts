export interface HostingerRequestPlan {
  title: string;
  priceOriginalTotal: number;
  discountOne: string;
  discountOneValue: number;
  referralDiscount: string;
  referralDiscountValue: number;
  price: number;
  description: {
    line: string;
  }[];
  discountDescription: string;
  priceAndDiscount: string;
  discountSubDescription: {
    line: string;
  }[];
  link: string;
}

export interface HostingerResponsePlan {
  id: string;
  title: string;
  priceOriginalTotal: number;
  discountOne: string;
  discountOneValue: number;
  referralDiscount: string;
  referralDiscountValue: number;
  price: number;
  description: {
    line: string;
  }[];
  discountDescription: string;
  priceAndDiscount: string;
  discountSubDescription: {
    line: string;
  }[];
  link: string;
}
