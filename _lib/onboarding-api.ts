import { fetchAuthSession } from './amplify';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function getOnboardingStatus() {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${API_BASE}/onboarding/status`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to fetch onboarding status");
  }
  const data = await res.json();
  console.log(data);
  return data;
}

export async function getGoogleFonts() {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${API_BASE}/onboarding/fonts/google`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error("Font fetch error:", txt);
    throw new Error("Failed to fetch Google fonts");
  }

  const json = await res.json();
  return json.data || [];
}

export async function createOnboarding(data: {
  brand_name: string;
  industry: string;
  org_type: string;
  logo?: string;
  guideline_doc?: File;
  description?: string;
  onboarding_status: string;
}) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  formData.append("brand_name", data.brand_name);
  formData.append("industry", data.industry);
  formData.append("org_type", data.org_type);
  if (data.logo) formData.append("logo", data.logo);
  if (data.guideline_doc) formData.append("guideline_doc", data.guideline_doc);
  if (data.description) formData.append("description", data.description);
  formData.append("onboarding_status", data.onboarding_status);

  const res = await fetch(`${API_BASE}/onboarding/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to create onboarding");
  }
  return await res.json();
}

// Fetch final Brand DNA (archetypes, pyramid, scores) computed from onboarding game
export async function getBrandDNA(brandId: string, sessionId?: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const url = new URL(`${API_BASE}/brand-dna/${brandId}`);
  if (sessionId) url.searchParams.set("session_id", sessionId);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to fetch brand DNA");
  }
  const json = await res.json();
  console.log("--", json)
  return json.data;
}

// Fetch Audience Slider Results (demographics, slider_scores, summary)
export async function getAudienceResults(brandId: string, sessionId?: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const url = new URL(`${API_BASE}/brand-dna/${brandId}/audience`);
  if (sessionId) url.searchParams.set("session_id", sessionId);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to fetch audience results");
  }
  const json = await res.json();
  console.log("--", json)
  return json.data;
}

export async function updateBrandIndustry(brandId: string, industry: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  formData.append("industry", industry);

  const res = await fetch(`${API_BASE}/onboarding/${brandId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to update industry");
  }
  return await res.json();
}

export async function updateBrandLogo(brandId: string, logoFile: File) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  // Step 1: Get presigned upload URL (existing upload service)
  const uploadUrlResponse = await fetch(`${API_BASE}/upload/profile-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      filename: logoFile.name,
      content_type: logoFile.type,
      size: logoFile.size,
      brand_id: brandId,
      asset_type: "logo"
    }),
  });

  if (!uploadUrlResponse.ok) {
    const txt = await uploadUrlResponse.text();
    throw new Error(txt || "Failed to get upload URL");
  }

  const { uploadUrl, key } = await uploadUrlResponse.json();
  console.log(uploadUrl, key)

  // Step 2: Upload file to S3
  try {
    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": logoFile.type,
      },
      body: logoFile,
    });

    if (!uploadResponse.ok) {
      throw new Error("Failed to upload file to S3");
    }
  } catch (error) {
    throw new Error(`S3 upload failed: ${error}`);
  }

  // Step 3: Notify backend upload is complete
  const completeResponse = await fetch(`${API_BASE}/upload/complete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ key }),
  });

  if (!completeResponse.ok) {
    const txt = await completeResponse.text();
    throw new Error(txt || "Failed to complete upload");
  }

  const result = await completeResponse.json();
  const profileImageUrl: string = result.profileImageUrl;
  // Use rawUrl if available to avoid saving signed URL in DB
  const rawUrl: string = result.rawUrl || result.profileImageUrl;

  // Step 4: Persist logo URL on the brand via unified onboarding endpoint
  const formData = new FormData();
  formData.append("logo_url", rawUrl);

  const persistRes = await fetch(`${API_BASE}/onboarding/${brandId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!persistRes.ok) {
    const txt = await persistRes.text();
    throw new Error(txt || "Failed to save brand logo");
  }

  const json = await persistRes.json();
  return json.data?.logo_url ?? profileImageUrl;
}

export async function updateBrandFont(brandId: string, fontFamily: string | null, fontFile: File | null) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  let fontUrl = null;

  // Handle file upload if present
  if (fontFile) {
    // Step 1: Get presigned upload URL
    const uploadUrlResponse = await fetch(`${API_BASE}/upload/profile-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        filename: fontFile.name,
        content_type: fontFile.type,
        size: fontFile.size,
        brand_id: brandId,
        asset_type: "font"
      }),
    });

    if (!uploadUrlResponse.ok) {
      // Log detailed error for debugging
      const txt = await uploadUrlResponse.text();
      console.error("Upload URL Error:", txt);
      throw new Error(txt || "Failed to get upload URL for font");
    }

    const { uploadUrl, key } = await uploadUrlResponse.json();

    // Step 2: Upload file to S3
    try {
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": fontFile.type,
        },
        body: fontFile,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload font file to S3");
      }
    } catch (error) {
      throw new Error(`S3 upload failed: ${error}`);
    }

    // Step 3: Notify backend upload is complete
    const completeResponse = await fetch(`${API_BASE}/upload/complete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ key }),
    });

    if (!completeResponse.ok) {
      const txt = await completeResponse.text();
      throw new Error(txt || "Failed to complete font upload");
    }

    const result = await completeResponse.json();
    // Use rawUrl if available to avoid saving signed URL in DB
    fontUrl = result.rawUrl || result.profileImageUrl;
  }

  // Step 4: Persist font details on the brand
  const formData = new FormData();
  if (fontFamily) formData.append("font_family", fontFamily);
  if (fontUrl) formData.append("font_url", fontUrl);

  const persistRes = await fetch(`${API_BASE}/onboarding/${brandId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!persistRes.ok) {
    const txt = await persistRes.text();
    throw new Error(txt || "Failed to save brand font");
  }

  return await persistRes.json();
}

export async function updateBrandGuideline(brandId: string, guidelineDoc?: File, guidelineUrl?: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  if (guidelineDoc) formData.append("guideline_doc", guidelineDoc);
  if (guidelineUrl) formData.append("guideline_url", guidelineUrl);

  const res = await fetch(`${API_BASE}/onboarding/${brandId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to update guideline");
  }
  return await res.json();
}

export async function updateBrandDescription(brandId: string, description: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  formData.append("description", description);

  const res = await fetch(`${API_BASE}/onboarding/${brandId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to update description");
  }
  return await res.json();
}

export async function completeBrandDetails(brandId: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${API_BASE}/onboarding/${brandId}/complete-brand-details`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to complete brand details");
  }
  return await res.json();
}

export async function updateOnboardingStatus(brandId: string, status: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  formData.append("status", status);

  const res = await fetch(`${API_BASE}/onboarding/${brandId}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to update onboarding status");
  }
  return await res.json();
}

export async function resetOnboarding() {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${API_BASE}/onboarding/reset`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to reset onboarding");
  }
  return await res.json();
}

export async function getVisualIdentity(brandId: string) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${API_BASE}/brand-dna/${brandId}/visual-identity`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Failed to get visual identity");
  }

  const json = await res.json();
  return json.data;
}

export async function updateVisualIdentity(brandId: string, colors: string[]) {
  const session = await fetchAuthSession();
  const accessToken = session.tokens?.accessToken?.toString();
  if (!accessToken) {
    throw new Error("Not authenticated");
  }

  const formData = new FormData();
  colors.forEach(color => formData.append('colors', color));

  const res = await fetch(`${API_BASE}/brand-dna/${brandId}/visual-identity`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || "Failed to update visual identity");
  }

  return await res.json();
}
