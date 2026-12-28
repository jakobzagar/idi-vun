# Database Documentation

## Entity Relationship Diagram

```mermaid
erDiagram

        Role {
            USER USER
ORGANIZER ORGANIZER
ADMIN ADMIN
        }

        AttendanceStatus {
            GOING GOING
MAYBE MAYBE
NOT_GOING NOT_GOING
        }

  "User" {
    String id "🗝️"
    String email
    String passwordHash
    String username
    String avatarUrl "❓"
    Role role
    DateTime createdAt
    DateTime updatedAt
    }


  "RefreshToken" {
    String id "🗝️"
    String tokenHash
    DateTime expiresAt
    String previousTokenHash "❓"
    DateTime rotatedAt "❓"
    }


  "Event" {
    String id "🗝️"
    String title
    String description "❓"
    DateTime startAt
    DateTime endAt "❓"
    DateTime createdAt
    DateTime updatedAt
    }


  "Category" {
    String id "🗝️"
    String name
    String slug
    String description "❓"
    DateTime createdAt
    }


  "EventCategory" {

    }


  "UserInterest" {

    }


  "Location" {
    String id "🗝️"
    String name
    String address "❓"
    String city
    String postalCode "❓"
    String countryCode
    Float latitude "❓"
    Float longitude "❓"
    DateTime createdAt
    DateTime updatedAt
    }


  "Attendance" {
    String id "🗝️"
    AttendanceStatus status
    DateTime createdAt
    DateTime updatedAt
    }


  "Photo" {
    String id "🗝️"
    String imageUrl
    String caption "❓"
    DateTime createdAt
    }


  "Comment" {
    String id "🗝️"
    String content
    DateTime createdAt
    DateTime updatedAt
    }


  "PhotoRating" {
    String id "🗝️"
    Int score
    DateTime createdAt
    DateTime updatedAt
    }


  "Rating" {
    String id "🗝️"
    Int score
    String review "❓"
    DateTime createdAt
    DateTime updatedAt
    }

    "User" |o--|| "Role" : "enum:role"
    "RefreshToken" }o--|| "User" : "user"
    "Event" }o--|o "User" : "creator"
    "Event" }o--|o "Location" : "location"
    "EventCategory" }o--|| "Event" : "event"
    "EventCategory" }o--|| "Category" : "category"
    "UserInterest" }o--|| "User" : "user"
    "UserInterest" }o--|| "Category" : "category"
    "Attendance" |o--|| "AttendanceStatus" : "enum:status"
    "Attendance" }o--|| "User" : "user"
    "Attendance" }o--|| "Event" : "event"
    "Photo" }o--|| "User" : "user"
    "Photo" }o--|| "Event" : "event"
    "Comment" }o--|| "User" : "user"
    "Comment" }o--|| "Photo" : "photo"
    "PhotoRating" }o--|| "User" : "user"
    "PhotoRating" }o--|| "Photo" : "photo"
    "Rating" }o--|| "User" : "user"
    "Rating" }o--|| "Event" : "event"
```

## Generated Diagram

Source: [database-erd.mmd](./database-erd.mmd)
