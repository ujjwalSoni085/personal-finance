import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  ChartPieIcon,
  ArrowsRightLeftIcon,
  CircleStackIcon,
  DocumentChartBarIcon,
  CurrencyDollarIcon,
  Bars3Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const navigation = [
  { name: "Dashboard", href: "/", icon: ChartPieIcon },
  { name: "Transactions", href: "/transactions", icon: ArrowsRightLeftIcon },
  { name: "Investments", href: "/investments", icon: CircleStackIcon },
  { name: "Reports", href: "/reports", icon: DocumentChartBarIcon },
];

export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinkClasses = ({ isActive }) =>
    `flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-gray-300 hover:bg-gray-700 hover:text-white"
    }`;

  const NavLinks = () => (
    <>
      <div className="flex items-center justify-center h-16 border-b border-gray-700">
        <CurrencyDollarIcon className="h-8 w-8 text-indigo-400" />
        <span className="ml-3 text-xl font-bold text-white">FinTrack</span>
      </div>
      <nav className="mt-6 flex-1 px-2 space-y-2">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={navLinkClasses}
            onClick={() => setIsOpen(false)}
          >
            <item.icon className="h-6 w-6 mr-4" />
            {item.name}
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile menu button */}
      <div className="md:hidden absolute top-4 left-4 z-20">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-md text-gray-400 bg-gray-800 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
        >
          <span className="sr-only">Open sidebar</span>
          {isOpen ? (
            <XMarkIcon className="h-6 w-6" />
          ) : (
            <Bars3Icon className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-10 flex md:hidden transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="w-64 bg-gray-800 flex flex-col">
          <NavLinks />
        </div>
        <div
          className="flex-shrink-0 w-14"
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
        ></div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 bg-gray-800">
          <NavLinks />
        </div>
      </div>
    </>
  );
};
