export interface ProductProps {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Product {
  constructor(private readonly props: ProductProps) {}

  get id(): string {
    return this.props.id;
  }

  get stock(): number {
    return this.props.stock;
  }

  get price(): number {
    return this.props.price;
  }

  hasStock(quantity = 1): boolean {
    return this.props.stock >= quantity;
  }

  toPrimitives(): ProductProps {
    return { ...this.props };
  }
}
