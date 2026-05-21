// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../utils/axiosInstance";

// const API_BASE_URL = "https://api.mediscript.in/api";

// /* ─────────────────────────────────────────────
//    HELPER: Map Admin API → UI Template Shape
// ───────────────────────────────────────────── */
// const mapAdminTemplates = (apiData = []) => {
//   return apiData.map((item) => {
//     const template = item.templates?.[0] || {};
//     const history = template.clinicalHistory || {};
//     const plan = template.treatmentPlan || {};

//     return {
//       _id: item._id,
//       templateName: item.templateName || "Untitled Template",
//       disease: item.disease || "",
//       system: item.system || "",
//       category: item.system || "General",
//       usage: "Admin",

//       // ===== CLINICAL HISTORY =====
//       diagnosis: history.diagnosis || {},
//       chiefComplaint: history.chiefComplaint || "",
//       investigations: history.investigations || "",

//       // ===== LIFESTYLE =====
//       advice: plan.lifestyleAdvice?.text || "",
//       adviceImages: plan.lifestyleAdvice?.images || [],
//       advicePdfs: plan.lifestyleAdvice?.pdfs || [],

//       // ===== PRESCRIPTION =====
//       drugs:
//         plan.prescription?.map((p) => ({
//           serial: p.serial,
//           brand: p.brandName,
//           generic: p.genericName,
//           form: p.route,
//           dosage: `${p.dose} ${p.timings} ${p.duration}`.trim(),
//           notes: p.notes || "",
//         })) || [],

//       // ===== PROCEDURES & REFERRALS =====
//       procedures: plan.procedures || "",
//       referrals: plan.referrals || "",

//       isPersonal: false,
//     };
//   });
// };

// export const mapUsedTemplates = (templates = []) => {
//   return templates.map((t) => {
//     const firstTemplate = t.templates?.[0] || {};
//     const clinicalHistory = firstTemplate.clinicalHistory || {};
//     const treatmentPlan = firstTemplate.treatmentPlan || {};

//     return {
//       _id: t._id,
//       templateName: t.templateName || "Untitled Template",
//       system: t.system || "",
//       disease: t.disease || "",
//       category: t.system || "General",
//       usage: "Used",
//       source: t.source || "",
//       status: t.status || "",
//       isSelected: t.isSelected || false,
//       tags: t.tags || [],

//       // ✅ DATE
//       createdAt: t.createdAt
//         ? new Date(t.createdAt).toLocaleDateString("en-IN")
//         : "",

//       // ===== CLINICAL HISTORY =====
//       chiefComplaint: clinicalHistory.chiefComplaint || "",
//       investigations: clinicalHistory.investigations || "",
//       diagnosis: {
//         provisional: clinicalHistory.diagnosis?.provisional || "",
//         final: clinicalHistory.diagnosis?.final || "",
//       },

//       // ===== PRESCRIPTION (RAW – EDIT SAFE) =====
//       prescription: Array.isArray(treatmentPlan.medicines)
//         ? treatmentPlan.medicines.map((p, index) => ({
//             serial: p.serial || index + 1,
//             brandName: p.brandName || "",
//             genericName: p.genericName || "",
//             route: p.route || "",
//             dose: p.dose || "",
//             duration: p.duration || "",
//             timings: p.timings || "",
//             notes: p.notes || "",
//           }))
//         : [],

//       // ===== LIFESTYLE (MATCHES EDIT FORM) =====
//       lifestyleText: treatmentPlan.lifestyleAdvice?.text || "",

//       // ===== PROCEDURES & REFERRALS =====
//       procedures: treatmentPlan.procedures || "",
//       referrals: treatmentPlan.referrals || "",
//     };
//   });
// };



// const mapUpdatedTemplate = (t) => {
//   const template = t.customizedTemplate?.[0] || {};
//   const clinicalHistory = template.clinicalHistory || {};
//   const treatmentPlan = template.treatmentPlan || {};

//   return {
//     _id: t._id,
//     templateName: "Customized Template",
//     system: "",
//     disease: "",
//     category: "General",
//     usage: "Used",

//     chiefComplaint: clinicalHistory.chiefComplaint || "",
//     investigations: clinicalHistory.investigations || "",
//     diagnosis: template.diagnosis || {},

//     drugs:
//       treatmentPlan.medicines?.map((p, index) => ({
//         serial: index + 1,
//         brand: p.brandName || "",
//         generic: p.genericName || "",
//         form: p.route || "",
//         dosage: `${p.dose || ""} ${p.timings || ""} ${p.duration || ""}`.trim(),
//         notes: p.notes || "",
//       })) || [],

//     advice: treatmentPlan.lifestyleAdvice?.text || "",
//     adviceImages: treatmentPlan.lifestyleAdvice?.images || [],
//     advicePdfs: treatmentPlan.lifestyleAdvice?.pdfs || [],

//     procedures: treatmentPlan.procedures || "",
//     referrals: treatmentPlan.referrals || "",
//   };
// };

// const mapCustomTemplate = (t) => {
//   const template = t.customizedTemplate?.[0] || {};
//   const clinicalHistory = template.clinicalHistory || {};
//   const treatmentPlan = template.treatmentPlan || {};

//   return {
//     _id: t._id,
//     templateName: "Customized Template",
//     system: "",
//     disease: "",
//     category: "General",
//     usage: "Used",

//     // ===== CLINICAL HISTORY =====
//     chiefComplaint: clinicalHistory.chiefComplaint || "",
//     investigations: clinicalHistory.investigations || "",
//     diagnosis: clinicalHistory.diagnosis || {},

//     // ===== PRESCRIPTION =====
//     drugs:
//       treatmentPlan.medicines?.map((p, index) => ({
//         serial: index + 1,
//         brand: p.brandName || "",
//         generic: p.genericName || "",
//         form: p.route || "",
//         dosage: `${p.dose || ""} ${p.timings || ""} ${p.duration || ""}`.trim(),
//         notes: p.notes || "",
//       })) || [],

//     // ===== LIFESTYLE =====
//     advice: treatmentPlan.lifestyleAdvice?.text || "",
//     adviceImages: treatmentPlan.lifestyleAdvice?.images || [],
//     advicePdfs: treatmentPlan.lifestyleAdvice?.pdfs || [],

//     // ===== PROCEDURES & REFERRALS =====
//     procedures: treatmentPlan.procedures || "",
//     referrals: treatmentPlan.referrals || "",
//   };
// };

// /* ─────────────────────────────────────────────
//    THUNK: Fetch Admin Templates
// ───────────────────────────────────────────── */
// export const fetchAdminTemplates = createAsyncThunk(
//   "adminTemplates/fetchAdminTemplates",
//   async (_, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const response = await axiosInstance.get(
//         `${API_BASE_URL}/admin/templates?status=${"approved"}`,
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//           withCredentials: true,
//         }
//       );

//       if (!response.data?.success) {
//         throw new Error("Failed to fetch admin templates");
//       }

//       return mapAdminTemplates(response.data.data);
//     } catch (error) {
//       console.error("fetchAdminTemplates error:", error);
//       return rejectWithValue(
//         error.response?.data?.message ||
//           error.message ||
//           "Unable to load admin templates"
//       );
//     }
//   }
// );

// /* ───────────── POST: Use Admin Template ───────────── */
// export const useAdminTemplate = createAsyncThunk(
//   "adminTemplates/useAdminTemplate",
//   async ({ clinicId, templateId }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       const res = await axiosInstance.post(
//         "/api/doctor/prescriptions/select",
//         {
//           clinicId,
//           templateId, // ✅ send it in body
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || err.message);
//     }
//   }
// );

// /* ───────────── GET: Used Templates ───────────── */
// export const fetchUsedTemplates = createAsyncThunk(
//   "adminTemplates/fetchUsedTemplates",
//   async (clinicId, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       const res = await axiosInstance.get(
//         `${API_BASE_URL}/doctor/prescriptions/clinic/${clinicId}`,
//         {
//           headers: { Authorization: `Bearer ${accessToken}` },
//         }
//       );
    

//       return mapUsedTemplates(res.data.data); // ✅ map it
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || err.message);
//     }
//   }
// );
// export const fetchUsedTemplatesByclinicId = createAsyncThunk(
//   "adminTemplates/fetchUsedTemplatesByClinicId",
//   async ({ clinicId, templateId }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       console.log("API CALL", clinicId, templateId);

//       const res = await axiosInstance.get(
//         `${API_BASE_URL}/doctor/prescriptions/clinic/${clinicId}/${templateId}`,
//         {
//           headers: { Authorization: `Bearer ${accessToken}` },
//         }
//       );

//       console.log("API RESPONSE", res.data.data);
//       return res.data.data;
//     } catch (err) {
//       console.error("API ERROR", err);
//       return rejectWithValue(err.message);
//     }
//   }
// );


// /* ───────────── PUT: Update / Customize Doctor Template ───────────── */
// export const updateDoctorTemplate = createAsyncThunk(
//   "adminTemplates/updateDoctorTemplate",
//   async ({ templateId, clinicId, payload }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const res = await axiosInstance.put(
//         `/api/doctor/prescriptions/customize/${templateId}?clinicId=${clinicId}`,
//         payload, // 👈 customized template body
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!res.data?.success) {
//         throw new Error("Failed to update template");
//       }

//       return res.data.data; // updated template
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.message || err.message || "Update failed"
//       );
//     }
//   }
// );

// /* ───────────── POST: Create Doctor Custom Template ───────────── */
// export const createDoctorCustomTemplate = createAsyncThunk(
//   "adminTemplates/createDoctorCustomTemplate",
//   async ({ clinicId, payload }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const res = await axiosInstance.post(
//         `/api/doctor/prescriptions/templates/custom?clinicId=${clinicId}`,
//         payload, // 👈 request body
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!res.data?.success) {
//         throw new Error("Failed to create custom template");
//       }

//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.message || err.message || "Create failed"
//       );
//     }
//   }
// );

// /* ───────────── DELETE: Doctor Used / Custom Template ───────────── */
// export const deleteDoctorTemplate = createAsyncThunk(
//   "adminTemplates/deleteDoctorTemplate",
//   async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const res = await axiosInstance.delete(
//         `/api/doctor/prescriptions/templates/${templateId}?clinicId=${clinicId}`,
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!res.data?.success) {
//         throw new Error("Failed to delete template");
//       }

//       return templateId; // ✅ return deleted template ID
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.message || err.message || "Delete failed"
//       );
//     }
//   }
// );

// /* ───────────── POST: Mark Template as Favourite ───────────── */
// export const markTemplateFavourite = createAsyncThunk(
//   "adminTemplates/markTemplateFavourite",
//   async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const res = await axiosInstance.post(
//         `/api/doctor/prescriptions/templates/${templateId}/favourite?clinicId=${clinicId}`,
//         {},
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!res.data?.success) {
//         throw new Error("Failed to mark favourite");
//       }

//       return {
//         templateId,
//         favouriteData: res.data.data,
//       };
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.message || err.message || "Favourite failed"
//       );
//     }
//   }
// );

// /* ───────────── GET: Favourite Templates ───────────── */
// export const fetchFavouriteTemplates = createAsyncThunk(
//   "adminTemplates/fetchFavouriteTemplates",
//   async (clinicId, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const res = await axiosInstance.get(
//         `/api/doctor/prescriptions/templates/favourites?clinicId=${clinicId}`,
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!res.data?.success) {
//         throw new Error("Failed to fetch favourite templates");
//       }

//       // ✅ reuse existing mapper
//       return mapUsedTemplates(res.data.data);
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.message || err.message || "Fetch favourites failed"
//       );
//     }
//   }
// );

// /* ───────────── DELETE: Unmark Template as Favourite ───────────── */
// export const unmarkTemplateFavourite = createAsyncThunk(
//   "adminTemplates/unmarkTemplateFavourite",
//   async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
//     try {
//       const {
//         auth: { accessToken },
//       } = getState();

//       if (!accessToken) {
//         return rejectWithValue("Authentication token missing");
//       }

//       const res = await axiosInstance.delete(
//         `/api/doctor/prescriptions/templates/${templateId}/favourite?clinicId=${clinicId}`,
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );

//       if (!res.data?.success) {
//         throw new Error("Failed to unfavourite template");
//       }

//       return templateId; // ✅ only need ID
//     } catch (err) {
//       return rejectWithValue(
//         err.response?.data?.message || err.message || "Unfavourite failed"
//       );
//     }
//   }
// );

// /* ─────────────────────────────────────────────
//    SLICE
// ───────────────────────────────────────────── */
// const adminTemplatesSlice = createSlice({
//   name: "adminTemplates",
//   initialState: {
//     templates: [],
//     usedTemplates: [],
//     favouriteTemplates: [],
//     loading: false,
//     error: null,
//   },
//   reducers: {
//     clearAdminTemplates: (state) => {
//       state.templates = [];
//       state.error = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // ───── FETCH ADMIN ─────
//       .addCase(fetchAdminTemplates.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchAdminTemplates.fulfilled, (state, action) => {
//         state.loading = false;
//         state.templates = action.payload;
//       })
//       .addCase(fetchAdminTemplates.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── FETCH USED ─────
//       .addCase(fetchUsedTemplates.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(fetchUsedTemplates.fulfilled, (state, action) => {
//         state.loading = false;
//         state.usedTemplates = action.payload;
//       })
//       .addCase(fetchUsedTemplates.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })
//       .addCase(fetchUsedTemplatesByclinicId.pending, (state) => {
//         state.loading = true;
//       })
//       .addCase(fetchUsedTemplatesByclinicId.fulfilled, (state, action) => {
//         state.loading = false;
//         state.usedTemplates = action.payload;
//       })
//       .addCase(fetchUsedTemplatesByclinicId.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── UPDATE TEMPLATE (PUT) ─────
//       .addCase(updateDoctorTemplate.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(updateDoctorTemplate.fulfilled, (state, action) => {
//         state.loading = false;

//         const updated = mapUpdatedTemplate(action.payload);

//         // 🔁 replace in usedTemplates
//         const index = state.usedTemplates.findIndex(
//           (t) => t._id === updated._id
//         );

//         if (index !== -1) {
//           state.usedTemplates[index] = updated;
//         } else {
//           state.usedTemplates.unshift(updated);
//         }
//       })
//       .addCase(updateDoctorTemplate.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── CREATE CUSTOM TEMPLATE (POST) ─────
//       .addCase(createDoctorCustomTemplate.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(createDoctorCustomTemplate.fulfilled, (state, action) => {
//         state.loading = false;

//         const created = mapCustomTemplate(action.payload);

//         // 🔥 add to usedTemplates list
//         state.usedTemplates.unshift(created);
//       })
//       .addCase(createDoctorCustomTemplate.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── DELETE TEMPLATE ─────
//       .addCase(deleteDoctorTemplate.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(deleteDoctorTemplate.fulfilled, (state, action) => {
//         state.loading = false;

//         // 🔥 remove from usedTemplates
//         state.usedTemplates = state.usedTemplates.filter(
//           (t) => t._id !== action.payload
//         );
//       })
//       .addCase(deleteDoctorTemplate.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── MARK FAVOURITE ─────
//       .addCase(markTemplateFavourite.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(markTemplateFavourite.fulfilled, (state, action) => {
//         state.loading = false;

//         const { templateId } = action.payload;

//         // update usedTemplates
//         state.usedTemplates = state.usedTemplates.map((t) =>
//           t._id === templateId ? { ...t, isFavourite: true } : t
//         );

//         // update admin templates
//         state.templates = state.templates.map((t) =>
//           t._id === templateId ? { ...t, isFavourite: true } : t
//         );

//         // 🔥 ensure favouriteTemplates contains it
//         const favExists = state.favouriteTemplates.some(
//           (t) => t._id === templateId
//         );

//         if (!favExists) {
//           const favTemplate =
//             state.usedTemplates.find((t) => t._id === templateId) ||
//             state.templates.find((t) => t._id === templateId);

//           if (favTemplate) {
//             state.favouriteTemplates.unshift({
//               ...favTemplate,
//               isFavourite: true,
//             });
//           }
//         }
//       })
//       .addCase(markTemplateFavourite.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── FETCH FAVOURITES ─────
//       .addCase(fetchFavouriteTemplates.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchFavouriteTemplates.fulfilled, (state, action) => {
//         state.loading = false;
//         state.favouriteTemplates = action.payload.map((t) => ({
//           ...t,
//           isFavourite: true, // ✅ IMPORTANT
//         }));
//       })
//       .addCase(fetchFavouriteTemplates.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })

//       // ───── UNMARK FAVOURITE ─────
//       .addCase(unmarkTemplateFavourite.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(unmarkTemplateFavourite.fulfilled, (state, action) => {
//         state.loading = false;
//         const templateId = action.payload;

//         // remove favourite flag from usedTemplates
//         state.usedTemplates = state.usedTemplates.map((t) =>
//           t._id === templateId ? { ...t, isFavourite: false } : t
//         );

//         // remove favourite flag from admin templates
//         state.templates = state.templates.map((t) =>
//           t._id === templateId ? { ...t, isFavourite: false } : t
//         );

//         // 🔥 remove from favouriteTemplates list
//         state.favouriteTemplates = state.favouriteTemplates.filter(
//           (t) => t._id !== templateId
//         );
//       })
//       .addCase(unmarkTemplateFavourite.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       });
//   },
// });

// export const { clearAdminTemplates } = adminTemplatesSlice.actions;

// export default adminTemplatesSlice.reducer;


import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

const API_BASE_URL = "https://api.mediscript.in/api";

/* ─────────────────────────────────────────────
   HELPER: Map Admin API → UI Template Shape
───────────────────────────────────────────── */
const mapAdminTemplates = (apiData = []) => {
  return apiData.map((item) => {
    const template = item.templates?.[0] || {};
    const history = template.clinicalHistory || {};
    const plan = template.treatmentPlan || {};

    return {
      _id: item._id,
      templateName: item.templateName || "Untitled Template",
      disease: item.disease || "",
      system: item.system || "",
      category: item.system || "General",
      usage: "Admin",

      // ===== CLINICAL HISTORY =====
      diagnosis: history.diagnosis || {},
      chiefComplaint: history.chiefComplaint || "",
      investigations: history.investigations || "",

      // ===== LIFESTYLE =====
      advice: plan.lifestyleAdvice?.text || "",
      adviceImages: plan.lifestyleAdvice?.images || [],
      advicePdfs: plan.lifestyleAdvice?.pdfs || [],

      // ===== PRESCRIPTION =====
      prescription: Array.isArray(plan.medicines)
        ? plan.medicines.map((p, index) => ({

          
            serial: p.serial || index + 1,
            brandName: p.defaultBrandName || "",
            medicineName: p.medicineName || "",
            route: p.route || "",
            dosage: p.dosage || "",
            duration: p.duration || "",
            frequency:p.frequency || "",
            instructions: p.instructions || "",
            form: p.form || "",
            timings:p.timings || ""
          }))
        : [],

      // ===== PROCEDURES & REFERRALS =====
      procedures: plan.procedures || "",
      referrals: plan.referrals || "",

      isPersonal: false,
    };
  });
};

export const mapUsedTemplates = (templates = []) => {
  return templates.map((t) => {
    const firstTemplate = t.templates?.[0] || {};
    const clinicalHistory = firstTemplate.clinicalHistory || {};
    const treatmentPlan = firstTemplate.treatmentPlan || {};

   


    return {
      _id: t._id,
      templateName: t.templateName || "Untitled Template",
      system: t.system || "",
      disease: t.disease || "",
      category: t.system || "General",
      usage: "Used",
      source: t.source || "",
      status: t.status || "",
      isSelected: t.isSelected || false,
      tags: t.tags || [],

      // ✅ DATE
      createdAt: t.createdAt
        ? new Date(t.createdAt).toLocaleDateString("en-IN")
        : "",

      // ===== CLINICAL HISTORY =====
      chiefComplaint: clinicalHistory.chiefComplaint || "",
      investigations: clinicalHistory.investigations || "",
      diagnosis: {
        provisional: clinicalHistory.diagnosis?.provisional || "",
        final: clinicalHistory.diagnosis?.final || "",
      },

      // ===== PRESCRIPTION (RAW – EDIT SAFE) =====
      prescription: Array.isArray(treatmentPlan.medicines)
        ? treatmentPlan.medicines.map((p, index) => ({

          
            serial: p.serial || index + 1,
            brandName: p.defaultBrandName || "",
            medicineName: p.medicineName || "",
            route: p.route || "",
            dosage: p.dosage || "",
            duration: p.duration || "",
            frequency:p.frequency || "",
            instructions: p.instructions || "",
            form: p.form || "",
            timings:p.timings || ""
          }))
        : [],

      // ===== LIFESTYLE (MATCHES EDIT FORM) =====
      lifestyleText: treatmentPlan.lifestyleAdvice?.text || "",

      // ===== PROCEDURES & REFERRALS =====
      procedures: treatmentPlan.procedures || "",
      referrals: treatmentPlan.referrals || "",
    };
  });
};



const mapUpdatedTemplate = (t) => {
  const template = t.customizedTemplate?.[0] || {};
  const clinicalHistory = template.clinicalHistory || {};
  const treatmentPlan = template.treatmentPlan || {};

  return {
    _id: t._id,
    templateName: "Customized Template",
    system: "",
    disease: "",
    category: "General",
    usage: "Used",

    chiefComplaint: clinicalHistory.chiefComplaint || "",
    investigations: clinicalHistory.investigations || "",
    diagnosis: template.diagnosis || {},

    drugs:
      treatmentPlan.medicines?.map((p, index) => ({
        serial: index + 1,
        brand: p.brandName || "",
        generic: p.genericName || "",
        form: p.route || "",
        dosage: `${p.dose || ""} ${p.timings || ""} ${p.duration || ""}`.trim(),
        notes: p.notes || "",
      })) || [],

    advice: treatmentPlan.lifestyleAdvice?.text || "",
    adviceImages: treatmentPlan.lifestyleAdvice?.images || [],
    advicePdfs: treatmentPlan.lifestyleAdvice?.pdfs || [],

    procedures: treatmentPlan.procedures || "",
    referrals: treatmentPlan.referrals || "",
  };
};

const mapCustomTemplate = (t) => {
  const template = t.customizedTemplate?.[0] || {};
  const clinicalHistory = template.clinicalHistory || {};
  const treatmentPlan = template.treatmentPlan || {};

  return {
    _id: t._id,
    templateName: "Customized Template",
    system: "",
    disease: "",
    category: "General",
    usage: "Used",

    // ===== CLINICAL HISTORY =====
    chiefComplaint: clinicalHistory.chiefComplaint || "",
    investigations: clinicalHistory.investigations || "",
    diagnosis: clinicalHistory.diagnosis || {},

    // ===== PRESCRIPTION =====
    drugs:
      treatmentPlan.medicines?.map((p, index) => ({
        serial: index + 1,
        brand: p.brandName || "",
        generic: p.genericName || "",
        form: p.route || "",
        dosage: `${p.dose || ""} ${p.timings || ""} ${p.duration || ""}`.trim(),
        notes: p.notes || "",
      })) || [],

    // ===== LIFESTYLE =====
    advice: treatmentPlan.lifestyleAdvice?.text || "",
    adviceImages: treatmentPlan.lifestyleAdvice?.images || [],
    advicePdfs: treatmentPlan.lifestyleAdvice?.pdfs || [],

    // ===== PROCEDURES & REFERRALS =====
    procedures: treatmentPlan.procedures || "",
    referrals: treatmentPlan.referrals || "",
  };
};

/* ─────────────────────────────────────────────
   THUNK: Fetch Admin Templates
───────────────────────────────────────────── */
export const fetchAdminTemplates = createAsyncThunk(
  "adminTemplates/fetchAdminTemplates",
  async (_, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const response = await axiosInstance.get(
        `${API_BASE_URL}/admin/templates?status=${"approved"}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          withCredentials: true,
        }
      );

      if (!response.data?.success) {
        throw new Error("Failed to fetch admin templates");
      }

      return mapAdminTemplates(response.data.data);
    } catch (error) {
      console.error("fetchAdminTemplates error:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to load admin templates"
      );
    }
  }
);

/* ───────────── POST: Use Admin Template ───────────── */
export const useAdminTemplate = createAsyncThunk(
  "adminTemplates/useAdminTemplate",
  async ({ clinicId, templateId }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const res = await axiosInstance.post(
        "/api/doctor/prescriptions/select",
        {
          clinicId,
          templateId, // ✅ send it in body
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

/* ───────────── GET: Used Templates ───────────── */
export const fetchUsedTemplates = createAsyncThunk(
  "adminTemplates/fetchUsedTemplates",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      const res = await axiosInstance.get(
        `${API_BASE_URL}/doctor/prescriptions/clinic/${clinicId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
    

      return mapUsedTemplates(res.data.data); // ✅ map it
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
export const fetchUsedTemplatesByclinicId = createAsyncThunk(
  "adminTemplates/fetchUsedTemplatesByClinicId",
  async ({ clinicId, templateId }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      console.log("API CALL", clinicId, templateId);

      const res = await axiosInstance.get(
        `${API_BASE_URL}/doctor/prescriptions/clinic/${clinicId}/${templateId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      console.log("API RESPONSE", res.data.data);
      return res.data.data;
    } catch (err) {
      console.error("API ERROR", err);
      return rejectWithValue(err.message);
    }
  }
);


/* ───────────── PUT: Update / Customize Doctor Template ───────────── */
export const updateDoctorTemplate = createAsyncThunk(
  "adminTemplates/updateDoctorTemplate",
  async ({ templateId, clinicId, payload }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.put(
        `/api/doctor/prescriptions/customize/${templateId}?clinicId=${clinicId}`,
        payload, // 👈 customized template body
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.data?.success) {
        throw new Error("Failed to update template");
      }

      return res.data.data; // updated template
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Update failed"
      );
    }
  }
);

/* ───────────── POST: Create Doctor Custom Template ───────────── */
export const createDoctorCustomTemplate = createAsyncThunk(
  "adminTemplates/createDoctorCustomTemplate",
  async ({ clinicId, payload }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.post(
        `/api/doctor/prescriptions/templates/custom?clinicId=${clinicId}`,
        payload, // 👈 request body
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.data?.success) {
        throw new Error("Failed to create custom template");
      }

      return res.data.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Create failed"
      );
    }
  }
);

/* ───────────── DELETE: Doctor Used / Custom Template ───────────── */
export const deleteDoctorTemplate = createAsyncThunk(
  "adminTemplates/deleteDoctorTemplate",
  async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.delete(
        `/api/doctor/prescriptions/templates/${templateId}?clinicId=${clinicId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.data?.success) {
        throw new Error("Failed to delete template");
      }

      return templateId; // ✅ return deleted template ID
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Delete failed"
      );
    }
  }
);

/* ───────────── POST: Mark Template as Favourite ───────────── */
export const markTemplateFavourite = createAsyncThunk(
  "adminTemplates/markTemplateFavourite",
  async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.post(
        `/api/doctor/prescriptions/templates/${templateId}/favourite?clinicId=${clinicId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.data?.success) {
        throw new Error("Failed to mark favourite");
      }

      return {
        templateId,
        favouriteData: res.data.data,
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Favourite failed"
      );
    }
  }
);

/* ───────────── GET: Favourite Templates ───────────── */
export const fetchFavouriteTemplates = createAsyncThunk(
  "adminTemplates/fetchFavouriteTemplates",
  async (clinicId, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.get(
        `/api/doctor/prescriptions/templates/favourites?clinicId=${clinicId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.data?.success) {
        throw new Error("Failed to fetch favourite templates");
      }

      // ✅ reuse existing mapper
      return mapUsedTemplates(res.data.data);
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Fetch favourites failed"
      );
    }
  }
);

/* ───────────── DELETE: Unmark Template as Favourite ───────────── */
export const unmarkTemplateFavourite = createAsyncThunk(
  "adminTemplates/unmarkTemplateFavourite",
  async ({ templateId, clinicId }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { accessToken },
      } = getState();

      if (!accessToken) {
        return rejectWithValue("Authentication token missing");
      }

      const res = await axiosInstance.delete(
        `/api/doctor/prescriptions/templates/${templateId}/favourite?clinicId=${clinicId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!res.data?.success) {
        throw new Error("Failed to unfavourite template");
      }

      return templateId; // ✅ only need ID
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Unfavourite failed"
      );
    }
  }
);

/* ─────────────────────────────────────────────
   SLICE
───────────────────────────────────────────── */
const adminTemplatesSlice = createSlice({
  name: "adminTemplates",
  initialState: {
    templates: [],
    usedTemplates: [],
    favouriteTemplates: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearAdminTemplates: (state) => {
      state.templates = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ───── FETCH ADMIN ─────
      .addCase(fetchAdminTemplates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.templates = action.payload;
      })
      .addCase(fetchAdminTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── FETCH USED ─────
      .addCase(fetchUsedTemplates.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUsedTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.usedTemplates = action.payload;
      })
      .addCase(fetchUsedTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchUsedTemplatesByclinicId.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUsedTemplatesByclinicId.fulfilled, (state, action) => {
        state.loading = false;
        state.usedTemplates = action.payload;
      })
      .addCase(fetchUsedTemplatesByclinicId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── UPDATE TEMPLATE (PUT) ─────
      .addCase(updateDoctorTemplate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateDoctorTemplate.fulfilled, (state, action) => {
        state.loading = false;

        const updated = mapUpdatedTemplate(action.payload);

        // 🔁 replace in usedTemplates
        const index = state.usedTemplates.findIndex(
          (t) => t._id === updated._id
        );

        if (index !== -1) {
          state.usedTemplates[index] = updated;
        } else {
          state.usedTemplates.unshift(updated);
        }
      })
      .addCase(updateDoctorTemplate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── CREATE CUSTOM TEMPLATE (POST) ─────
      .addCase(createDoctorCustomTemplate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createDoctorCustomTemplate.fulfilled, (state, action) => {
        state.loading = false;

        const created = mapCustomTemplate(action.payload);

        // 🔥 add to usedTemplates list
        state.usedTemplates.unshift(created);
      })
      .addCase(createDoctorCustomTemplate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── DELETE TEMPLATE ─────
      .addCase(deleteDoctorTemplate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteDoctorTemplate.fulfilled, (state, action) => {
        state.loading = false;

        // 🔥 remove from usedTemplates
        state.usedTemplates = state.usedTemplates.filter(
          (t) => t._id !== action.payload
        );
      })
      .addCase(deleteDoctorTemplate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── MARK FAVOURITE ─────
      .addCase(markTemplateFavourite.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(markTemplateFavourite.fulfilled, (state, action) => {
        state.loading = false;

        const { templateId } = action.payload;

        // update usedTemplates
        state.usedTemplates = state.usedTemplates.map((t) =>
          t._id === templateId ? { ...t, isFavourite: true } : t
        );

        // update admin templates
        state.templates = state.templates.map((t) =>
          t._id === templateId ? { ...t, isFavourite: true } : t
        );

        // 🔥 ensure favouriteTemplates contains it
        const favExists = state.favouriteTemplates.some(
          (t) => t._id === templateId
        );

        if (!favExists) {
          const favTemplate =
            state.usedTemplates.find((t) => t._id === templateId) ||
            state.templates.find((t) => t._id === templateId);

          if (favTemplate) {
            state.favouriteTemplates.unshift({
              ...favTemplate,
              isFavourite: true,
            });
          }
        }
      })
      .addCase(markTemplateFavourite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── FETCH FAVOURITES ─────
      .addCase(fetchFavouriteTemplates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFavouriteTemplates.fulfilled, (state, action) => {
        state.loading = false;
        state.favouriteTemplates = action.payload.map((t) => ({
          ...t,
          isFavourite: true, // ✅ IMPORTANT
        }));
      })
      .addCase(fetchFavouriteTemplates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ───── UNMARK FAVOURITE ─────
      .addCase(unmarkTemplateFavourite.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(unmarkTemplateFavourite.fulfilled, (state, action) => {
        state.loading = false;
        const templateId = action.payload;

        // remove favourite flag from usedTemplates
        state.usedTemplates = state.usedTemplates.map((t) =>
          t._id === templateId ? { ...t, isFavourite: false } : t
        );

        // remove favourite flag from admin templates
        state.templates = state.templates.map((t) =>
          t._id === templateId ? { ...t, isFavourite: false } : t
        );

        // 🔥 remove from favouriteTemplates list
        state.favouriteTemplates = state.favouriteTemplates.filter(
          (t) => t._id !== templateId
        );
      })
      .addCase(unmarkTemplateFavourite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAdminTemplates } = adminTemplatesSlice.actions;

export default adminTemplatesSlice.reducer;