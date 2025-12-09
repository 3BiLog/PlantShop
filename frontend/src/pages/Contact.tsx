"use client";

import type React from "react";
import { useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Alert, AlertDescription } from "../components/ui/alert";
import {
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Send,
  CheckCircle,
  User,
  MessageSquare,
  Shield,
  Zap,
  Award,
} from "lucide-react";
import Header from "./Header";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    setIsSubmitted(true);
    setIsLoading(false);

    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 3000);
  };

  const teamMembers = [
    {
      id: 1,
      name: "Ngô Phạm Viết Long",
      role: "Frontend Developer & UI/UX Designer",
      bio: "Chuyên gia về React, TypeScript và thiết kế giao diện người dùng. Đam mê tạo ra những trải nghiệm web đẹp mắt và thân thiện với người dùng.",
      avatar: "/public/24IT150.jpg",
      email: "longnpv.24it@vku.udn.vn",
      github: "https://github.com/3BiLog",
      linkedin: "https://linkedin.com/in/npvlong0509",
      specialties: ["React", "TypeScript", "UI/UX Design", "Responsive Design"],
    },
    {
      id: 2,
      name: "Nguyễn Công Tuệ Khang",
      role: "Full-stack Developer & Plant Expert",
      bio: "Kỹ sư phần mềm với kinh nghiệm về backend development và kiến thức sâu về cây cảnh. Đảm bảo website hoạt động mượt mà và cung cấp thông tin chính xác về thực vật.",
      avatar: "/public/AvtKhang.jpg",
      email: "khangnct.24it@vku.udn.vn",
      github: "https://github.com/KhangNguyenCongTuan",
      linkedin: "https://www.linkedin.com/in/khangnct/",
      specialties: [
        "Node.js",
        "Database Design",
        "Plant Care",
        "API Development",
      ],
    },
  ];

  const trustIndicators = [
    {
      icon: Shield,
      label: "100% Bảo mật",
      description: "Thông tin được bảo vệ tuyệt đối",
    },
    {
      icon: Zap,
      label: "Hỗ trợ nhanh",
      description: "Phản hồi trong vòng 24 giờ",
    },
    {
      icon: Award,
      label: "Được tin tưởng",
      description: "Hơn 1000+ khách hàng hài lòng",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F3]">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-20 animate-fade-in-up">
          <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-[#2D5A27] via-[#1e3d1a] to-[#2D5A27] bg-clip-text text-transparent mb-6 leading-tight">
            Chúng tôi luôn sẵn sàng lắng nghe
          </h1>

          <p className="text-xl text-gray-700 max-w-3xl mx-auto mb-8">
            Có câu hỏi hay góp ý? Hãy liên hệ với đội ngũ PlantShop. Chúng tôi
            cam kết phản hồi nhanh chóng và giải quyết mọi vấn đề của bạn.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {trustIndicators.map((indicator, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-2 border-transparent hover:border-[#E8B4A0]"
              >
                <div className="p-3 bg-gradient-to-br from-[#2D5A27] to-[#1e3d1a] rounded-full mb-3">
                  <indicator.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-[#2D5A27] mb-1">
                  {indicator.label}
                </h3>
                <p className="text-sm text-gray-600">{indicator.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Members */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-[#2D5A27] mb-4">
            Đội ngũ phát triển
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-[#E8B4A0] to-[#d89a80] rounded-full mx-auto mb-12"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {teamMembers.map((member, idx) => (
              <Card
                key={member.id}
                className="overflow-hidden hover:shadow-2xl transition-all duration-500 rounded-3xl border-2 border-[#2D5A27]/10 shadow-lg hover:-translate-y-1 hover:border-[#E8B4A0] animate-fade-in-up bg-white"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <CardContent className="p-8">
                  <div className="flex items-start space-x-6">
                    <div className="relative flex-shrink-0">
                      <img
                        src={member.avatar || "/images/Avatar.jpg"}
                        alt={member.name}
                        className="w-28 h-28 rounded-2xl object-cover border-4 border-[#E8B4A0] shadow-lg"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-[#2D5A27] mb-1">
                        {member.name}
                      </h3>
                      <p className="text-[#E8B4A0] font-semibold mb-3 text-lg">
                        {member.role}
                      </p>
                      <p className="text-gray-700 mb-5 leading-relaxed">
                        {member.bio}
                      </p>

                      <div className="mb-5">
                        <p className="text-sm font-bold text-[#2D5A27] mb-3">
                          Chuyên môn:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {member.specialties.map((specialty, index) => (
                            <span
                              key={index}
                              className="px-4 py-2 bg-gradient-to-r from-[#F7F5F3] to-[#E8B4A0]/20 text-[#2D5A27] text-xs font-bold rounded-full shadow-sm border border-[#E8B4A0]/30"
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-[#E8B4A0]/30">
                        <div className="flex items-center space-x-2 text-gray-700">
                          <Mail className="h-5 w-5 text-[#E8B4A0]" />
                          <a
                            href={`mailto:${member.email}`}
                            className="hover:text-[#2D5A27] transition-colors font-medium"
                          >
                            {member.email}
                          </a>
                        </div>
                        <div className="flex items-center space-x-4">
                          <a
                            href={member.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-gray-700 hover:text-[#2D5A27] transition-colors font-medium"
                          >
                            <Github className="h-5 w-5" />
                            <span>GitHub</span>
                          </a>
                          <a
                            href={member.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-gray-700 hover:text-[#2D5A27] transition-colors font-medium"
                          >
                            <Linkedin className="h-5 w-5" />
                            <span>LinkedIn</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="animate-fade-in-up">
            <Card className="rounded-3xl shadow-xl border-2 border-[#2D5A27]/10 h-full bg-white">
              <CardHeader className="bg-gradient-to-r from-[#2D5A27] to-[#1e3d1a] text-white rounded-t-3xl pb-8">
                <CardTitle className="flex items-center space-x-3 text-2xl">
                  <MessageSquare className="h-6 w-6" />
                  <span>Gửi góp ý cho chúng tôi</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                {isSubmitted ? (
                  <Alert className="border-[#2D5A27] bg-[#F7F5F3] rounded-xl">
                    <CheckCircle className="h-5 w-5 text-[#2D5A27]" />
                    <AlertDescription className="text-[#2D5A27] font-medium text-base">
                      Cảm ơn bạn đã gửi góp ý! Chúng tôi sẽ phản hồi trong vòng
                      24 giờ.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <Label htmlFor="name" className="text-base font-bold text-[#2D5A27]">
                          Họ và tên
                        </Label>
                        <div className="relative mt-2">
                          <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                          <Input
                            id="name"
                            type="text"
                            placeholder="Nhập họ tên"
                            value={formData.name}
                            onChange={(e) =>
                              setFormData({ ...formData, name: e.target.value })
                            }
                            className="pl-12 h-12 border-2 focus:border-[#E8B4A0] focus:ring-2 focus:ring-[#E8B4A0]/20 rounded-xl"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="email" className="text-base font-bold text-[#2D5A27]">
                          Email
                        </Label>
                        <div className="relative mt-2">
                          <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                email: e.target.value,
                              })
                            }
                            className="pl-12 h-12 border-2 focus:border-[#E8B4A0] focus:ring-2 focus:ring-[#E8B4A0]/20 rounded-xl"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="subject" className="text-base font-bold text-[#2D5A27]">
                        Chủ đề
                      </Label>
                      <Input
                        id="subject"
                        type="text"
                        placeholder="Chủ đề góp ý hoặc câu hỏi"
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        className="mt-2 h-12 border-2 focus:border-[#E8B4A0] focus:ring-2 focus:ring-[#E8B4A0]/20 rounded-xl"
                      />
                    </div>

                    <div>
                      <Label htmlFor="message" className="text-base font-bold text-[#2D5A27]">
                        Nội dung
                      </Label>
                      <Textarea
                        id="message"
                        placeholder="Chia sẻ góp ý, câu hỏi hoặc phản hồi..."
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        className="mt-2 min-h-[150px] border-2 focus:border-[#E8B4A0] focus:ring-2 focus:ring-[#E8B4A0]/20 rounded-xl"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-[#2D5A27] to-[#1e3d1a] hover:from-[#1e3d1a] hover:to-[#2D5A27] h-12 text-lg text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        "Đang gửi..."
                      ) : (
                        <>
                          <Send className="h-5 w-5 mr-2" />
                          Gửi góp ý
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8 animate-fade-in-up">
            <Card className="rounded-3xl shadow-xl border-2 border-[#2D5A27]/10 bg-white">
              <CardHeader className="bg-gradient-to-br from-[#F7F5F3] to-[#E8B4A0]/20 rounded-t-3xl pb-6">
                <CardTitle className="text-2xl text-[#2D5A27]">Thông tin liên hệ</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="flex items-start space-x-5">
                  <div className="bg-gradient-to-br from-[#2D5A27] to-[#1e3d1a] p-4 rounded-2xl flex-shrink-0">
                    <Mail className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#2D5A27] text-lg">Email</h3>
                    <p className="text-gray-700 mt-2">hello@plantshop.com</p>
                    <p className="text-gray-700">support@plantshop.com</p>
                  </div>
                </div>

                <div className="flex items-start space-x-5">
                  <div className="bg-gradient-to-br from-[#E8B4A0] to-[#d89a80] p-4 rounded-2xl flex-shrink-0">
                    <Phone className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#2D5A27] text-lg">
                      Điện thoại
                    </h3>
                    <p className="text-gray-700 mt-2">+84 123 456 789</p>
                    <p className="text-gray-700">+84 987 654 321</p>
                  </div>
                </div>

                <div className="flex items-start space-x-5">
                  <div className="bg-gradient-to-br from-[#2D5A27] to-[#1e3d1a] p-4 rounded-2xl flex-shrink-0">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#2D5A27] text-lg">Địa chỉ</h3>
                    <p className="text-gray-700 mt-2">
                      123 Đường Cây Xanh
                      <br />
                      Quận 1, TP. Hồ Chí Minh
                      <br />
                      Việt Nam
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl shadow-xl border-2 border-[#2D5A27]/10 bg-white">
              <CardHeader className="bg-gradient-to-br from-[#F7F5F3] to-[#E8B4A0]/20 rounded-t-3xl pb-6">
                <CardTitle className="text-2xl text-[#2D5A27]">Giờ làm việc</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-4 text-gray-700">
                  <div className="flex justify-between pb-4 border-b border-[#E8B4A0]/30">
                    <span className="font-bold text-[#2D5A27]">Thứ 2 - Thứ 6:</span>
                    <span className="font-semibold text-[#E8B4A0]">
                      8:00 - 18:00
                    </span>
                  </div>
                  <div className="flex justify-between pb-4 border-b border-[#E8B4A0]/30">
                    <span className="font-bold text-[#2D5A27]">Thứ 7:</span>
                    <span className="font-semibold text-[#E8B4A0]">
                      9:00 - 17:00
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-[#2D5A27]">Chủ nhật:</span>
                    <span className="font-semibold text-[#E8B4A0]">
                      10:00 - 16:00
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20">
          <h2 className="text-4xl font-bold text-center text-[#2D5A27] mb-4">
            Câu hỏi thường gặp
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-[#E8B4A0] to-[#d89a80] rounded-full mx-auto mb-12"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-[#2D5A27]/10 hover:border-[#E8B4A0] hover:-translate-y-1 bg-white">
              <CardContent className="p-8">
                <h3 className="font-bold text-lg mb-4 text-[#2D5A27]">
                  Làm thế nào để chăm sóc cây sau khi mua?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Mỗi sản phẩm đều có hướng dẫn chăm sóc chi tiết. Bạn cũng có
                  thể liên hệ với chúng tôi để được tư vấn cụ thể.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-[#2D5A27]/10 hover:border-[#E8B4A0] hover:-translate-y-1 bg-white">
              <CardContent className="p-8">
                <h3 className="font-bold text-lg mb-4 text-[#2D5A27]">
                  Thời gian giao hàng là bao lâu?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Chúng tôi giao hàng trong vòng 2-3 ngày làm việc tại TP.HCM và
                  3-5 ngày cho các tỉnh thành khác.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-[#2D5A27]/10 hover:border-[#E8B4A0] hover:-translate-y-1 bg-white">
              <CardContent className="p-8">
                <h3 className="font-bold text-lg mb-4 text-[#2D5A27]">
                  Có chính sách đổi trả không?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Chúng tôi hỗ trợ đổi trả trong vòng 7 ngày nếu cây không đúng
                  mô tả hoặc bị hư hại trong quá trình vận chuyển.
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-[#2D5A27]/10 hover:border-[#E8B4A0] hover:-translate-y-1 bg-white">
              <CardContent className="p-8">
                <h3 className="font-bold text-lg mb-4 text-[#2D5A27]">
                  Có dịch vụ tư vấn miễn phí không?
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  Có! Đội ngũ của chúng tôi sẵn sàng tư vấn miễn phí về việc
                  chọn cây và cách chăm sóc phù hợp với không gian của bạn.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}