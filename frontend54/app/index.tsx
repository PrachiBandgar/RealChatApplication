import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

export default function Index() {
  const [route, setRoute] = useState<
    "/login" | "/dashboard" | null
  >(null);

  useEffect(() => {
    checkToken();
  }, []);

  const checkToken = async () => {
    const token =
      await AsyncStorage.getItem("token");

    if (token) {
      setRoute("/dashboard");
    } else {
      setRoute("/login");
    }
  };

  if (!route) return null;

  return <Redirect href={route} />;
}