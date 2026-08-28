export interface CustomerProps {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: Date;
}

export class Customer {
  constructor(private readonly props: CustomerProps) {}

  get id(): string {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  toPrimitives(): CustomerProps {
    return { ...this.props };
  }
}
