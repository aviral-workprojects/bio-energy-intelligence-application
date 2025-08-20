import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Leaf, Zap, Calculator, MapPin, TrendingUp, Award } from "lucide-react";
import biaLogoPath from "@assets/bia_logo_1755698929016.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-sage-50 to-forest-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-forest-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <img src={biaLogoPath} alt="BIA Logo" className="w-10 h-10" />
              <div>
                <h1 className="text-xl font-bold text-forest-800">BIA</h1>
                <p className="text-xs text-forest-600">Bio-energy Intelligence</p>
              </div>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'} 
              className="bg-forest-600 hover:bg-forest-700 text-white"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <img src={biaLogoPath} alt="BIA Logo" className="w-24 h-24 mx-auto mb-6" />
            <h2 className="text-5xl font-bold text-forest-800 mb-6">
              Transform Waste into <span className="text-sage-600">Clean Energy</span>
            </h2>
            <p className="text-xl text-forest-700 max-w-3xl mx-auto mb-8">
              BIA is the premium AI-powered platform that helps organizations track waste contributions, 
              calculate bio-energy feasibility, and maximize ROI while creating a sustainable future.
            </p>
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-gradient-to-r from-forest-600 to-sage-600 hover:from-forest-700 hover:to-sage-700 text-white px-8 py-3 text-lg"
            >
              Start Your Journey
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-forest-800 mb-12">
            Why Choose BIA?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-forest-200 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-forest-100 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-forest-600" />
                </div>
                <h4 className="text-xl font-semibold text-forest-800 mb-2">
                  Energy Generation Tracking
                </h4>
                <p className="text-forest-600">
                  Monitor real-time energy production from your waste with detailed analytics and forecasting.
                </p>
              </CardContent>
            </Card>

            <Card className="border-sage-200 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-sage-100 rounded-lg flex items-center justify-center mb-4">
                  <Calculator className="w-6 h-6 text-sage-600" />
                </div>
                <h4 className="text-xl font-semibold text-forest-800 mb-2">
                  ROI Calculator
                </h4>
                <p className="text-forest-600">
                  Calculate precise return on investment with comprehensive feasibility analysis for any Indian city.
                </p>
              </CardContent>
            </Card>

            <Card className="border-forest-200 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Leaf className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="text-xl font-semibold text-forest-800 mb-2">
                  Environmental Impact
                </h4>
                <p className="text-forest-600">
                  Track CO₂ savings and environmental benefits with tree planting equivalents.
                </p>
              </CardContent>
            </Card>

            <Card className="border-gold-200 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gold-100 rounded-lg flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-gold-600" />
                </div>
                <h4 className="text-xl font-semibold text-forest-800 mb-2">
                  Interactive Maps
                </h4>
                <p className="text-forest-600">
                  Visualize facility locations and explore waste-to-energy opportunities across India.
                </p>
              </CardContent>
            </Card>

            <Card className="border-forest-200 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-forest-100 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-forest-600" />
                </div>
                <h4 className="text-xl font-semibold text-forest-800 mb-2">
                  AI-Powered Forecasting
                </h4>
                <p className="text-forest-600">
                  Get 5-year projections with AI-driven insights for waste growth and energy potential.
                </p>
              </CardContent>
            </Card>

            <Card className="border-sage-200 bg-white/60 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-sage-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-sage-600" />
                </div>
                <h4 className="text-xl font-semibold text-forest-800 mb-2">
                  Premium Analytics
                </h4>
                <p className="text-forest-600">
                  Access detailed reports and export capabilities for comprehensive project planning.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-forest-600 to-sage-600">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-white mb-4">
            Ready to Transform Your Waste into Energy?
          </h3>
          <p className="text-xl text-forest-100 mb-8">
            Join organizations across India who are creating a sustainable future with BIA.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-forest-600 hover:bg-forest-50 px-8 py-3 text-lg font-semibold"
          >
            Get Started Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-forest-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <img src={biaLogoPath} alt="BIA Logo" className="w-8 h-8" />
            <span className="text-lg font-bold">BIA - Bio-energy Intelligence Application</span>
          </div>
          <p className="text-forest-200">
            Empowering sustainable waste-to-energy solutions across India
          </p>
        </div>
      </footer>
    </div>
  );
}
