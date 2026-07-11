export type ConsultationStackParamList = {
  DoctorList: undefined;
  DoctorDetail: { doctorId: string };
  UpcomingConsultations: undefined;
};

export type ShopStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  Checkout: undefined;
};

export type HealthRecordsStackParamList = {
  HealthRecords: undefined;
};

export type RootTabParamList = {
  Consultation: undefined;
  Shop: undefined;
  HealthRecords: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Settings: undefined;
};
