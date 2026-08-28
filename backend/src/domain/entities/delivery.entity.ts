export interface DeliveryProps {
  id: string;
  customerId: string;
  address: string;
  city: string;
  phone: string;
  status: string;
  createdAt: Date;
}

export class Delivery {
  constructor(private readonly props: DeliveryProps) {}

  get id(): string {
    return this.props.id;
  }

  get customerId(): string {
    return this.props.customerId;
  }

  toPrimitives(): DeliveryProps {
    return { ...this.props };
  }
}
