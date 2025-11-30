import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Zap, Share2, Award } from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Create Illustrated Stories with AI
            </h1>
            <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
              Story Wizard uses advanced AI to help you generate compelling stories and stunning illustrations instantly.
            </p>
            <div className="flex justify-center space-x-4">
              <Link
                to="/register"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Powerful Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <Zap className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Fast Generation
              </h3>
              <p className="text-gray-600">
                Generate stories and illustrations in seconds using AI
              </p>
            </div>

            <div className="text-center p-6">
              <BookOpen className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Organize Stories
              </h3>
              <p className="text-gray-600">
                Manage your stories in a personal library
              </p>
            </div>

            <div className="text-center p-6">
              <Share2 className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Share & Export
              </h3>
              <p className="text-gray-600">
                Export as PDF or share with unique links
              </p>
            </div>

            <div className="text-center p-6">
              <Award className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Quality Content
              </h3>
              <p className="text-gray-600">
                Professional-grade stories and images
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            How It Works
          </h2>
          <div className="space-y-8">
            <div>
              <div className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full mb-4 font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Provide a Prompt
              </h3>
              <p className="text-gray-600">
                Describe the story you want to tell
              </p>
            </div>

            <div>
              <div className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full mb-4 font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Generate & Customize
              </h3>
              <p className="text-gray-600">
                AI generates story content and scenes
              </p>
            </div>

            <div>
              <div className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full mb-4 font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Illustrate Scenes
              </h3>
              <p className="text-gray-600">
                Generate AI artwork for each scene
              </p>
            </div>

            <div>
              <div className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full mb-4 font-bold">
                4
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Share or Export
              </h3>
              <p className="text-gray-600">
                Publish your story or export as PDF
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
