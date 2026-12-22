// All API request and response types. Field names match the API exactly.

// ---------------------------------------------------------------------------------------
// Envelope
// ---------------------------------------------------------------------------------------

/** Every API response. Success is `data.success`. */
export type typeResponse<T = null> = {
  success: boolean;
  data: T;
  error: string | null;
  fieldErrors?: Record<string, string[]>;
};

// ---------------------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------------------

export type Role = "tenant" | "manager";
export type ApplicationStatus = "Pending" | "Denied" | "Approved" | "Closed";
export type PaymentStatus = "Pending" | "Paid" | "Failed";
export type PaymentType = "property" | "application";
export type MediaType = "image" | "video";

// ---------------------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------------------

export type userResponseType = {
  id: number;
  role: Role;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  emailVerified: boolean;
  // managers only
  address?: string;
  nin?: string;
  tire?: string;
  profileVerified?: boolean;
};

export type tenantResponseType = userResponseType & { favorites: propertyResponseType[] };
export type managerResponseType = userResponseType;

export type signUpType = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  password: string;
  role: Role;
};

export type signInType = { email: string; password: string };
export type googleSignInType = { credential: string };
export type emailType = { email: string };
export type verifyTokenType = { email: string; token: string };
export type changePasswordType = { email: string; password: string; resetToken: string };

export type updateUserType = {
  id: number;
  firstName?: string;
  lastName?: string;
  phone?: string;
  state?: string;
  city?: string;
  /** managers only */
  address?: string;
};

// ---------------------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------------------

export type coordinatesType = { longitude: number; latitude: number };

export type locationResponseType = {
  id: number;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  coordinates: coordinatesType;
};

/** url: the full link, added by the API (never sent back) */
export type mediaItemType = { key: string; mediaType: MediaType; url?: string };

export type propertyResponseType = {
  id: number;
  name: string;
  description: string;
  pricePerMonth: number;
  otherFees: number;
  totalFee: number;
  applicationFee: number;
  /** JSON string of mediaItemType[]; the first item is the cover */
  mediaUrls: string;
  amenities: string[];
  highlights: string[];
  isPetsAllowed: boolean;
  isParkingIncluded: boolean;
  beds: number;
  baths: number;
  squareFeet: number | null;
  propertyType: string;
  postedDate: string;
  averageRating: number | null;
  numberOfReviews: number | null;
  availStatus: boolean;
  publishStatus: boolean;
  activeStatus: boolean;
  /** true until the listing fee is paid */
  pendingStatus: boolean;
  deleteStatus: boolean;
  locationId: number;
  managerId: number;
  location: locationResponseType;
  manager?: managerResponseType;
};

/** GET /properties/:id also returns the applications the caller may see. */
export type propertyDetailResponseType = propertyResponseType & { applications: applicationResponseType[] };

export type propertyType = {
  name: string;
  description: string;
  pricePerMonth: number;
  otherFees: number;
  applicationFee: number;
  amenities: string[];
  highlights: string[];
  isPetsAllowed: boolean;
  isParkingIncluded: boolean;
  propertyType: string;
  beds: number;
  baths: number;
  squareFeet: number;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  activeStatus?: boolean;
  mediaUrls: mediaItemType[];
};

export type updatePropertyType = propertyType & { id: number };
export type updatePropertyMediaType = { id: number; media: mediaItemType[] };

/** GET /properties filters. "any" / "" mean no filter. */
export type propertySearchParams = {
  favoriteIds?: string;
  priceMin?: number;
  priceMax?: number;
  beds?: string;
  baths?: string;
  propertyType?: string;
  squareFeetMin?: number;
  squareFeetMax?: number;
  /** comma separated */
  amenities?: string;
  latitude?: number;
  longitude?: number;
};

export type aiSuggestionResponseType = { name: string; description: string };

// ---------------------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------------------

export type applicationResponseType = {
  id: number;
  applicationDate: string;
  status: ApplicationStatus;
  propertyId: number;
  tenantId: number;
  name: string;
  email: string;
  phoneNumber: string;
  message: string | null;
  createdAt: string;
};

/** email and phone are "" until the application is approved */
export type applicationPersonType = Pick<userResponseType, "id" | "role" | "firstName" | "lastName" | "email" | "phone">;

export type applicationDetailResponseType = applicationResponseType & {
  property: Omit<propertyResponseType, "manager"> & { manager: applicationPersonType };
  tenant: applicationPersonType;
};

export type applicationFormType = { name: string; email: string; phoneNumber: string; message?: string };
export type editApplicationType = Partial<applicationFormType> & { id: number };
export type listApplicationsType = { id: number; type: Role };

// ---------------------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------------------

export type createPaymentType =
  | { type: "property"; propertyId: number }
  | ({ type: "application"; propertyId: number } & applicationFormType);

export type paymentResponseType = {
  reference: string;
  amount: number;
  email: string;
  authorization_url: string;
  access_code: string;
};

export type paymentStatusResponseType = {
  reference: string;
  type: PaymentType;
  amount: number;
  paymentStatus: PaymentStatus;
  propertyId: number | null;
  applicationId: number | null;
  paidAt: string | null;
};

// ---------------------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------------------

export type presignedUrlType = { name: string; type: string; size: number };
export type presignedUrlResponseType = { uploadUrl: string; key: string; mediaType: MediaType };
export type createMultipartType = { fileName: string; contentType: string; fileSize: number };
export type multipartPartType = { key: string; uploadId: string; partNumber: number };
export type completeMultipartType = {
  key: string;
  uploadId: string;
  parts: { PartNumber: number; ETag: string }[];
};
export type abortMultipartType = { key: string; uploadId: string };

// ---------------------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------------------

export type messageType = {
  id: number;
  senderId: number;
  senderRole: Role;
  receiverId: number;
  receiverRole: Role;
  content: string;
  isRead: boolean;
  createdAt: string;
  applicationId?: number;
};

export type conversationType = {
  applicationId: number;
  propertyId: number;
  propertyName: string;
  otherParty: {
    id: number;
    role: Role;
    firstName: string;
    lastName: string;
  };
  lastMessage: {
    content: string;
    createdAt: string;
    isRead: boolean;
    senderRole: Role;
  };
  unreadCount: number;
};

export type conversationMetaType = {
  applicationId: number;
  propertyId: number;
  propertyName: string;
  otherParty: {
    id: number;
    role: Role;
    firstName: string;
    lastName: string;
  };
};

export type sendMessageType = {
  receiverId: number;
  receiverRole: Role;
  content: string;
  applicationId: number;
};

export type getConversationResponseType = {
  success: boolean;
  data: messageType[];
  conversation?: conversationMetaType;
  error: string | null;
};
