import { getAuthToken } from "@/lib/firebase/authToken";

const fetchAllInterviews = async () => {
  try {
    const token = await getAuthToken();
    if (!token) {
      throw new Error("Not authenticated");
    }

    const response = await fetch(`/api/interview/get-interviews`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result?.error || "Failed to fetch interview list");
    }

    if (!result?.data) {
      return {
        state: false,
        error: "No interview list found",
        message: "No data",
      };
    }

    return {
      state: true,
      data: result.data,
      message: result.message || "Success",
    };
  } catch (err) {
    console.error("Interview fetch error:", err);
    return {
      state: false,
      error: err.message || "Something went wrong",
      message: "Failed",
    };
  }
};

export default fetchAllInterviews;
