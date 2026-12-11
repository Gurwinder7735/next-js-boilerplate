import { API_TAGS } from "@/lib/api/api.constants";
import { BFF_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { baseApi } from "@/lib/api/root-api";
import { broadcastAuthEvent } from "@/lib/auth";
import { clearAuthSession, setAuthenticatedUser } from "@/store";
import type { AuthUser } from "@/types";
import type {
  ForgotPasswordFormValues,
  LoginFormValues,
  RegisterFormValues,
  ResetPasswordFormValues,
  SetupPinFormValues,
  VerifyPinFormValues,
} from "../schemas/auth.schemas";
import type { AuthActionResponse, CheckPinResponse, MeResponse } from "../types/auth.types";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    checkPin: builder.query<CheckPinResponse, void>({
      query: () => BFF_AUTH_ENDPOINTS.CHECK_PIN,
      providesTags: [API_TAGS.SESSION],
    }),
    getMe: builder.query<AuthUser, void>({
      query: () => BFF_AUTH_ENDPOINTS.ME,
      transformResponse: (response: MeResponse) => response.data,
      providesTags: [API_TAGS.SESSION],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setAuthenticatedUser(data));
        } catch {
          dispatch(clearAuthSession());
        }
      },
    }),
    verifyPin: builder.mutation<AuthActionResponse, VerifyPinFormValues>({
      query: (body) => ({
        url: BFF_AUTH_ENDPOINTS.VERIFY_PIN,
        method: "POST",
        body,
      }),
      invalidatesTags: [API_TAGS.SESSION],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          broadcastAuthEvent("LOGIN");
          await dispatch(authApi.endpoints.getMe.initiate(undefined, { forceRefetch: true }));
        } catch {
          // Error is surfaced to the mutation caller via .unwrap()
        }
      },
    }),
    setupPin: builder.mutation<AuthActionResponse, SetupPinFormValues>({
      query: (body) => ({
        url: BFF_AUTH_ENDPOINTS.SETUP_PIN,
        method: "POST",
        body,
      }),
      invalidatesTags: [API_TAGS.SESSION],
    }),
    refreshSession: builder.mutation<AuthActionResponse, void>({
      query: () => ({
        url: BFF_AUTH_ENDPOINTS.REFRESH,
        method: "POST",
      }),
    }),
    logout: builder.mutation<AuthActionResponse, void>({
      query: () => ({
        url: BFF_AUTH_ENDPOINTS.LOGOUT,
        method: "POST",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearAuthSession());
          dispatch(baseApi.util.resetApiState());
          broadcastAuthEvent("LOGOUT");
        }
      },
    }),
    loginWithCredentials: builder.mutation<AuthActionResponse, LoginFormValues>({
      query: (body) => ({
        url: BFF_AUTH_ENDPOINTS.LOGIN,
        method: "POST",
        body,
      }),
      invalidatesTags: [API_TAGS.SESSION],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          broadcastAuthEvent("LOGIN");
          if (data.data?.user) {
            dispatch(setAuthenticatedUser(data.data.user));
          } else {
            await dispatch(authApi.endpoints.getMe.initiate(undefined, { forceRefetch: true }));
          }
        } catch {
          // Error is surfaced to the mutation caller via .unwrap()
        }
      },
    }),
    registerWithCredentials: builder.mutation<AuthActionResponse, RegisterFormValues>({
      query: ({ name, email, password }) => {
        const trimmed = name.trim();
        const parts = trimmed ? trimmed.split(/\s+/) : [];
        const firstName = parts[0];
        const lastName = parts.length > 1 ? parts.slice(1).join(" ") : undefined;
        return {
          url: BFF_AUTH_ENDPOINTS.REGISTER,
          method: "POST",
          body: {
            email,
            password,
            ...(firstName ? { firstName } : {}),
            ...(lastName ? { lastName } : {}),
          },
        };
      },
      invalidatesTags: [API_TAGS.SESSION],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          broadcastAuthEvent("LOGIN");
          if (data.data?.user) {
            dispatch(setAuthenticatedUser(data.data.user));
          }
        } catch {
          // Error is surfaced to the mutation caller via .unwrap()
        }
      },
    }),
    forgotPassword: builder.mutation<AuthActionResponse, ForgotPasswordFormValues>({
      query: (body) => ({
        url: BFF_AUTH_ENDPOINTS.FORGOT_PASSWORD,
        method: "POST",
        body,
      }),
    }),
    resetPassword: builder.mutation<
      AuthActionResponse,
      Pick<ResetPasswordFormValues, "token" | "newPassword">
    >({
      query: (body) => ({
        url: BFF_AUTH_ENDPOINTS.RESET_PASSWORD,
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useCheckPinQuery,
  useGetMeQuery,
  useVerifyPinMutation,
  useSetupPinMutation,
  useRefreshSessionMutation,
  useLogoutMutation,
  useLoginWithCredentialsMutation,
  useRegisterWithCredentialsMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
