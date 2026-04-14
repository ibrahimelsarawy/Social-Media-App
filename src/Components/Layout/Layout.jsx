import React from "react";
import Footer from "./../Footer/Footer";
import Navbar from "./../Navbar/Navbar";
import { Outlet, useNavigation } from "react-router-dom";
import Loader from "../Loader/Loader";

export default function Layout() {
  const navigation = useNavigation();

  return (
    <>
      <Navbar />

      {/* 🔥 LOADING AUTOMATIC */}
      {navigation.state === "loading" && <Loader />}

      <div className="w-full min-h-screen mx-auto sm:px-4 px-0">
        <Outlet />
      </div>

      <Footer />
    </>
  );
}