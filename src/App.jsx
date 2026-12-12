import React from "react";
import { RouterProvider } from "react-router-dom";
import router from "./Router/RouterController";
import ToastListener from "./components/Common/ToastListener";

const App = () => {
  return (
    <>
      <ToastListener />
      <RouterProvider router={router} />
    </>
  );
};

export default App;
