import { SetupResponseDto } from '@/setup/setup-response.dto';

export class SetupMapper {
  static toPersistent(setup: SetupResponseDto): SetupMapperDTO {
    return {
      name: setup.name,
      price: setup.price,
      imageUrl: setup.imageUrl,
      productUrl: setup.productUrl,
      slug: setup.slug,
      nameFull: setup.nameFull || null,
    };
  }
}

type SetupMapperDTO = {
  name: string;
  price: number;
  productUrl: string;
  imageUrl: string;
  slug: string;
  nameFull: string | null;
};
