import OrderedMap "mo:base/OrderedMap";
import Nat "mo:base/Nat";
import Iter "mo:base/Iter";
import Time "mo:base/Time";
import Principal "mo:base/Principal";
import Debug "mo:base/Debug";

import AccessControl "authorization/access-control";


persistent actor {
  transient let natMap = OrderedMap.Make<Nat>(Nat.compare);
  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);

  var events = natMap.empty<Event>();
  var reservations = natMap.empty<Reservation>();
  var nextEventId = 0;
  var nextReservationId = 0;
  var userProfiles = principalMap.empty<UserProfile>();

  let accessControlState = AccessControl.initState();

  public type EventStatus = {
    #active;
    #ended;
    #suspended;
  };

  public type Event = {
    id : Nat;
    title : Text;
    description : Text;
    date : Text;
    time : Text;
    location : Text;
    owner : Principal;
    status : EventStatus;
    createdAt : Int;
    updatedAt : Int;
  };

  public type Reservation = {
    id : Nat;
    eventId : Nat;
    user : Principal;
    reservedAt : Int;
  };

  public type UserProfile = {
    name : Text;
    // Add other user metadata if needed
  };

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    principalMap.get(userProfiles, caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    userProfiles := principalMap.put(userProfiles, caller, profile);
  };

  public query func getUserProfile(user : Principal) : async ?UserProfile {
    principalMap.get(userProfiles, user);
  };

  public shared ({ caller }) func createEvent(title : Text, description : Text, date : Text, time : Text, location : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can create events");
    };

    let eventId = nextEventId;
    nextEventId += 1;

    let newEvent : Event = {
      id = eventId;
      title;
      description;
      date;
      time;
      location;
      owner = caller;
      status = #active;
      createdAt = Time.now();
      updatedAt = Time.now();
    };

    events := natMap.put(events, eventId, newEvent);
    eventId;
  };

  public shared ({ caller }) func updateEvent(id : Nat, title : Text, description : Text, date : Text, time : Text, location : Text) : async Bool {
    switch (natMap.get(events, id)) {
      case (null) { false };
      case (?existingEvent) {
        if (existingEvent.owner != caller) {
          Debug.trap("Unauthorized: Only event owners can update events");
        };

        let updatedEvent : Event = {
          id;
          title;
          description;
          date;
          time;
          location;
          owner = existingEvent.owner;
          status = existingEvent.status;
          createdAt = existingEvent.createdAt;
          updatedAt = Time.now();
        };
        events := natMap.put(events, id, updatedEvent);
        true;
      };
    };
  };

  public shared ({ caller }) func deleteEvent(id : Nat) : async Bool {
    switch (natMap.get(events, id)) {
      case (null) { false };
      case (?existingEvent) {
        if (existingEvent.owner != caller) {
          Debug.trap("Unauthorized: Only event owners can delete events");
        };
        events := natMap.delete(events, id);
        true;
      };
    };
  };

  public shared ({ caller }) func changeEventStatus(id : Nat, status : EventStatus) : async Bool {
    switch (natMap.get(events, id)) {
      case (null) { false };
      case (?existingEvent) {
        if (existingEvent.owner != caller) {
          Debug.trap("Unauthorized: Only event owners can change event status");
        };

        let updatedEvent : Event = {
          id = existingEvent.id;
          title = existingEvent.title;
          description = existingEvent.description;
          date = existingEvent.date;
          time = existingEvent.time;
          location = existingEvent.location;
          owner = existingEvent.owner;
          status;
          createdAt = existingEvent.createdAt;
          updatedAt = Time.now();
        };
        events := natMap.put(events, id, updatedEvent);
        true;
      };
    };
  };

  public shared ({ caller }) func reserveSeat(eventId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can reserve seats");
    };

    switch (natMap.get(events, eventId)) {
      case (null) { Debug.trap("Event not found") };
      case (?event) {
        if (event.status != #active) {
          Debug.trap("Cannot reserve seat for non-active event");
        };

        let reservationId = nextReservationId;
        nextReservationId += 1;

        let newReservation : Reservation = {
          id = reservationId;
          eventId;
          user = caller;
          reservedAt = Time.now();
        };

        reservations := natMap.put(reservations, reservationId, newReservation);
        reservationId;
      };
    };
  };

  public query func getEvent(id : Nat) : async ?Event {
    natMap.get(events, id);
  };

  public query func getAllEvents() : async [Event] {
    Iter.toArray(natMap.vals(events));
  };

  public query func getActiveEvents() : async [Event] {
    Iter.toArray(
      Iter.filter(
        natMap.vals(events),
        func(event : Event) : Bool {
          event.status == #active;
        },
      )
    );
  };

  public query func getEndedEvents() : async [Event] {
    Iter.toArray(
      Iter.filter(
        natMap.vals(events),
        func(event : Event) : Bool {
          event.status == #ended;
        },
      )
    );
  };

  public query ({ caller }) func getMyEvents() : async [Event] {
    Iter.toArray(
      Iter.filter(
        natMap.vals(events),
        func(event : Event) : Bool {
          event.owner == caller;
        },
      )
    );
  };

  public query ({ caller }) func getMyReservations() : async [Reservation] {
    Iter.toArray(
      Iter.filter(
        natMap.vals(reservations),
        func(reservation : Reservation) : Bool {
          reservation.user == caller;
        },
      )
    );
  };

  public query func getEventReservations(eventId : Nat) : async [Reservation] {
    Iter.toArray(
      Iter.filter(
        natMap.vals(reservations),
        func(reservation : Reservation) : Bool {
          reservation.eventId == eventId;
        },
      )
    );
  };
};

