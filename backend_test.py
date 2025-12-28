import requests
import sys
import json
from datetime import datetime

class BrandGeniusAPITester:
    def __init__(self, base_url="https://brandflow-9.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "status": "PASS" if success else "FAIL",
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status_icon = "✅" if success else "❌"
        print(f"{status_icon} {name}: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    details = f"Status: {response.status_code}"
                    if isinstance(response_data, dict) and 'message' in response_data:
                        details += f" - {response_data['message']}"
                except:
                    details = f"Status: {response.status_code}"
            else:
                try:
                    error_data = response.json()
                    details = f"Expected {expected_status}, got {response.status_code} - {error_data.get('detail', 'Unknown error')}"
                except:
                    details = f"Expected {expected_status}, got {response.status_code} - {response.text[:100]}"

            self.log_test(name, success, details)
            return success, response.json() if success else {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_auth_flow(self):
        """Test complete authentication flow"""
        print("\n🔐 Testing Authentication Flow...")
        
        # Test user registration
        timestamp = datetime.now().strftime('%H%M%S')
        test_user = {
            "name": f"Test User {timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            
            # Test login with same credentials
            login_data = {
                "email": test_user["email"],
                "password": test_user["password"]
            }
            
            success, login_response = self.run_test(
                "User Login",
                "POST",
                "auth/login",
                200,
                data=login_data
            )
            
            if success:
                # Test get current user
                self.run_test(
                    "Get Current User",
                    "GET",
                    "auth/me",
                    200
                )
            
            return True
        
        return False

    def test_brand_generation(self):
        """Test brand generation functionality"""
        print("\n🎨 Testing Brand Generation...")
        
        brand_request = {
            "business_concept": "A sustainable fashion brand selling eco-friendly clothing made from recycled materials",
            "industry": "Fashion & Apparel",
            "target_audience": "Environmentally-conscious millennials and Gen Z consumers, aged 25-35",
            "brand_personality": "Modern, trustworthy, innovative"
        }
        
        success, response = self.run_test(
            "Generate Brand Identity",
            "POST",
            "brands/generate",
            200,
            data=brand_request
        )
        
        if success and 'brand_data' in response:
            brand_data = response['brand_data']
            
            # Validate brand data structure
            required_fields = ['name', 'manifesto', 'brand_voice', 'colors', 'typography', 'values']
            has_all_fields = all(field in brand_data for field in required_fields)
            
            self.log_test(
                "Brand Data Structure Validation",
                has_all_fields,
                f"Has all required fields: {has_all_fields}"
            )
            
            # Test saving the brand
            save_success, save_response = self.run_test(
                "Save Generated Brand",
                "POST",
                "brands/save",
                200,
                data=brand_data
            )
            
            if save_success and 'id' in save_response:
                brand_id = save_response['id']
                
                # Test getting saved brand
                self.run_test(
                    "Get Saved Brand",
                    "GET",
                    f"brands/{brand_id}",
                    200
                )
                
                return brand_id
        
        return None

    def test_document_workflow(self, brand_id=None):
        """Test document upload, analysis, and formatting"""
        print("\n📄 Testing Document Workflow...")
        
        document_data = {
            "title": "Test Marketing Proposal",
            "content": """# Marketing Strategy Proposal

## Executive Summary
This document outlines our comprehensive marketing strategy for the upcoming product launch.

## Market Analysis
The current market shows strong demand for sustainable products.

### Key Findings
- 75% of consumers prefer eco-friendly options
- Market growth rate of 15% annually
- Strong social media engagement

## Recommendations
1. Focus on digital marketing channels
2. Emphasize sustainability messaging
3. Partner with eco-influencers

## Budget Allocation
- Digital advertising: 40%
- Content creation: 30%
- Influencer partnerships: 20%
- Analytics and optimization: 10%

## Timeline
Phase 1: Research and planning (2 weeks)
Phase 2: Campaign launch (4 weeks)
Phase 3: Optimization (ongoing)

## Conclusion
This strategy positions us for significant market growth while maintaining our commitment to sustainability.""",
            "brand_id": brand_id
        }
        
        # Test document upload
        success, response = self.run_test(
            "Upload Document",
            "POST",
            "documents/upload",
            200,
            data=document_data
        )
        
        if success and 'id' in response:
            doc_id = response['id']
            
            # Test document analysis
            analysis_success, analysis_response = self.run_test(
                "Analyze Document",
                "POST",
                f"documents/{doc_id}/analyze",
                200
            )
            
            if analysis_success:
                # Validate analysis structure
                analysis = analysis_response
                has_structure = 'structure' in analysis
                has_quality = 'content_quality' in analysis
                
                self.log_test(
                    "Document Analysis Structure",
                    has_structure and has_quality,
                    f"Structure: {has_structure}, Quality: {has_quality}"
                )
                
                # Test document formatting
                format_success, format_response = self.run_test(
                    "Format Document",
                    "POST",
                    f"documents/{doc_id}/format",
                    200
                )
                
                if format_success:
                    # Test getting formatted document
                    self.run_test(
                        "Get Formatted Document",
                        "GET",
                        f"documents/{doc_id}",
                        200
                    )
                    
                    return doc_id
        
        return None

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        print("\n📊 Testing Dashboard Stats...")
        
        success, response = self.run_test(
            "Get Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )
        
        if success:
            # Validate stats structure
            required_stats = ['brands_count', 'documents_count', 'projects_count']
            has_all_stats = all(stat in response for stat in required_stats)
            
            self.log_test(
                "Dashboard Stats Structure",
                has_all_stats,
                f"Has all required stats: {has_all_stats}"
            )

    def test_projects_workflow(self, brand_id=None, doc_id=None):
        """Test project creation and management"""
        print("\n📁 Testing Projects Workflow...")
        
        project_data = {
            "name": "Test Project",
            "brand_id": brand_id,
            "document_ids": [doc_id] if doc_id else []
        }
        
        success, response = self.run_test(
            "Create Project",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if success and 'id' in response:
            project_id = response['id']
            
            # Test getting project
            self.run_test(
                "Get Project",
                "GET",
                f"projects/{project_id}",
                200
            )
            
            # Test getting all projects
            self.run_test(
                "Get All Projects",
                "GET",
                "projects",
                200
            )

    def test_data_retrieval(self):
        """Test data retrieval endpoints"""
        print("\n📋 Testing Data Retrieval...")
        
        # Test getting all brands
        self.run_test(
            "Get All Brands",
            "GET",
            "brands",
            200
        )
        
        # Test getting all documents
        self.run_test(
            "Get All Documents",
            "GET",
            "documents",
            200
        )

    def run_all_tests(self):
        """Run complete test suite"""
        print("🚀 Starting BrandGenius Studio Pro API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Test authentication first
        if not self.test_auth_flow():
            print("❌ Authentication failed - stopping tests")
            return self.generate_report()
        
        # Test brand generation
        brand_id = self.test_brand_generation()
        
        # Test document workflow
        doc_id = self.test_document_workflow(brand_id)
        
        # Test projects
        self.test_projects_workflow(brand_id, doc_id)
        
        # Test dashboard stats
        self.test_dashboard_stats()
        
        # Test data retrieval
        self.test_data_retrieval()
        
        return self.generate_report()

    def generate_report(self):
        """Generate final test report"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if self.tests_run - self.tests_passed > 0:
            print("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if result['status'] == 'FAIL':
                    print(f"  - {result['test']}: {result['details']}")
        
        print("\n✅ PASSED TESTS:")
        for result in self.test_results:
            if result['status'] == 'PASS':
                print(f"  - {result['test']}")
        
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": success_rate,
            "test_results": self.test_results
        }

def main():
    tester = BrandGeniusAPITester()
    results = tester.run_all_tests()
    
    # Return appropriate exit code
    return 0 if results["failed_tests"] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())