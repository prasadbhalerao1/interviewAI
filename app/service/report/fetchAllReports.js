import { getAuthToken } from "@/lib/firebase/authToken";

const fetchAllReports = async () => {
  try {
    const token = await getAuthToken();
    if (!token) {
      throw new Error("Not authenticated");
    }

    const response = await fetch(`/api/report/all-reports`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        state: false,
        error: `${result?.error} || 'Failed to fetch Report data'`,
        message: "Response Error fetchAllReports",
      };
    }

    if (!result?.data) {
      return {
        state: false,
        error: "No Report data found",
        message: "No data",
      };
    }

    return {
      state: true,
      data: result.data,
      message: result.message || "Success",
    };
  } catch (err) {
    console.error("Interview fetch error:", err); // Remove or replace with monitoring logger
    return {
      state: false,
      error: err.message || "Something went wrong",
      message: "Failed",
    };
  }
};

export default fetchAllReports;
