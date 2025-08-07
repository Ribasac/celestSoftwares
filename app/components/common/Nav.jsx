import React from "react";

const Nav = () => {
  return (
    <div className="fixed top-0 left-0 w-full">
      <div className="flex w-full justify-between text-nav px-section-x py-md items-center">
        <h1 className="text-text-primary text-subheading ">Celest</h1>
        <div className=""></div>

        <div>
          <div className="flex flex-col gap-[0.4vw] items-end">
            <div className="w-[5vw] h-[0.15vw] bg-control-dark"></div>
            <div className="w-[6vw] h-[0.15vw] bg-control-dark"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Nav;
