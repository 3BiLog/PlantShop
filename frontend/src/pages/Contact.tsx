import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Alert, AlertDescription } from '../components/ui/alert';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Github, 
  Linkedin, 
  Send,
  CheckCircle,
  User,
  MessageSquare
} from 'lucide-react';
import Header from './Header';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSubmitted(true);
    setIsLoading(false);
    
    // Reset form after 3 seconds
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

  const teamMembers = [
    {
      id: 1,
      name: 'Ngô Phạm Viết Long',
      role: 'Frontend Developer & UI/UX Designer',
      bio: 'Chuyên gia về React, TypeScript và thiết kế giao diện người dùng. Đam mê tạo ra những trải nghiệm web đẹp mắt và thân thiện với người dùng.',
      avatar: '/images/imgAdmin/24IT150.jpg',
      email: 'longnpv.24it@vku.udn.vn',
      github: 'https://github.com/3BiLog',
      linkedin: 'https://linkedin.com/in/npvlong0509',
      specialties: ['React', 'TypeScript', 'UI/UX Design', 'Responsive Design']
    },
    {
      id: 2,
      name: 'Nguyễn Công Tuệ Khang',
      role: 'Full-stack Developer & Plant Expert',
      bio: 'Kỹ sư phần mềm với kinh nghiệm về backend development và kiến thức sâu về cây cảnh. Đảm bảo website hoạt động mượt mà và cung cấp thông tin chính xác về thực vật.',
      avatar: '/images/imgAdmin/AvtKhang.jpg',
      email: 'khangnct.24it@vku.udn.vn',
      github: 'https://github.com/KhangNguyenCongTuan',
      linkedin: 'https://www.linkedin.com/in/khangnct/',
      specialties: ['Node.js', 'Database Design', 'Plant Care', 'API Development']
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Liên hệ với chúng tôi</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Gặp gỡ đội ngũ phát triển PlantShop và để lại góp ý của bạn. 
            Chúng tôi luôn sẵn sàng lắng nghe và cải thiện trải nghiệm của bạn.
          </p>
        </div>

        {/* Team Members */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Đội ngũ phát triển</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {teamMembers.map((member) => (
              <Card key={member.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="flex items-start space-x-6">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-green-100"
                    />
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{member.name}</h3>
                      <p className="text-green-600 font-medium mb-3">{member.role}</p>
                      <p className="text-gray-600 mb-4 leading-relaxed">{member.bio}</p>
                      
                      {/* Specialties */}
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Chuyên môn:</p>
                        <div className="flex flex-wrap gap-2">
                          {member.specialties.map((specialty, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                            >
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {/* Contact Info */}
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Mail className="h-4 w-4" />
                          <a href={`mailto:${member.email}`} className="hover:text-green-600 transition-colors">
                            {member.email}
                          </a>
                        </div>
                        <div className="flex items-center space-x-4">
                          <a
                            href={member.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-gray-600 hover:text-green-600 transition-colors"
                          >
                            <Github className="h-4 w-4" />
                            <span className="text-sm">GitHub</span>
                          </a>
                          <a
                            href={member.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-gray-600 hover:text-green-600 transition-colors"
                          >
                            <Linkedin className="h-4 w-4" />
                            <span className="text-sm">LinkedIn</span>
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
          {/* Contact Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5 text-green-600" />
                  <span>Gửi góp ý cho chúng tôi</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isSubmitted ? (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Cảm ơn bạn đã gửi góp ý! Chúng tôi sẽ phản hồi trong vòng 24 giờ.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Họ và tên *</Label>
                        <div className="relative mt-1">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Input
                            id="name"
                            type="text"
                            placeholder="Nhập họ tên của bạn"
                            value={formData.name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="email">Email *</Label>
                        <div className="relative mt-1">
                          <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="email@example.com"
                            value={formData.email}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, email: e.target.value })}
                            className="pl-10"
                            required
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="subject">Chủ đề</Label>
                      <Input
                        id="subject"
                        type="text"
                        placeholder="Chủ đề góp ý hoặc câu hỏi"
                        value={formData.subject}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, subject: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="message">Nội dung *</Label>
                      <Textarea
                        id="message"
                        placeholder="Chia sẻ góp ý, câu hỏi hoặc phản hồi của bạn về website..."
                        value={formData.message}
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, message: e.target.value })}
                        className="mt-1 min-h-[120px]"
                        required
                      />
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        'Đang gửi...'
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Gửi góp ý
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Contact Information */}
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin liên hệ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-green-100 p-3 rounded-full">
                    <Mail className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Email</h3>
                    <p className="text-gray-600">hello@plantshop.com</p>
                    <p className="text-gray-600">support@plantshop.com</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-green-100 p-3 rounded-full">
                    <Phone className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Điện thoại</h3>
                    <p className="text-gray-600">+84 123 456 789</p>
                    <p className="text-gray-600">+84 987 654 321</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-green-100 p-3 rounded-full">
                    <MapPin className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Địa chỉ</h3>
                    <p className="text-gray-600">
                      123 Đường Cây Xanh<br />
                      Quận 1, TP. Hồ Chí Minh<br />
                      Việt Nam
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Giờ làm việc</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-gray-600">
                  <div className="flex justify-between">
                    <span>Thứ 2 - Thứ 6:</span>
                    <span>8:00 - 18:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thứ 7:</span>
                    <span>9:00 - 17:00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Chủ nhật:</span>
                    <span>10:00 - 16:00</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">Câu hỏi thường gặp</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">Làm thế nào để chăm sóc cây sau khi mua?</h3>
                <p className="text-gray-600">
                  Mỗi sản phẩm đều có hướng dẫn chăm sóc chi tiết. Bạn cũng có thể liên hệ với chúng tôi để được tư vấn cụ thể.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">Thời gian giao hàng là bao lâu?</h3>
                <p className="text-gray-600">
                  Chúng tôi giao hàng trong vòng 2-3 ngày làm việc tại TP.HCM và 3-5 ngày cho các tỉnh thành khác.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">Có chính sách đổi trả không?</h3>
                <p className="text-gray-600">
                  Chúng tôi hỗ trợ đổi trả trong vòng 7 ngày nếu cây không đúng mô tả hoặc bị hư hại trong quá trình vận chuyển.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2">Có dịch vụ tư vấn miễn phí không?</h3>
                <p className="text-gray-600">
                  Có! Đội ngũ của chúng tôi sẵn sàng tư vấn miễn phí về việc chọn cây và cách chăm sóc phù hợp với không gian của bạn.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}