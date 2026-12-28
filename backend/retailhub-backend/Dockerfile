
# Stage 1: Build the Spring Boot application
FROM maven:3.10.3-eclipse-temurin-17-noble AS build

WORKDIR /workspace

# Copy Maven configuration first for dependency caching
COPY pom.xml .

RUN mvn -B -ntp dependency:go-offline

# Copy application source
COPY src ./src

# Package the application
RUN mvn -B -ntp -DskipTests package


# Stage 2: Run the application
FROM eclipse-temurin:17-jre-noble

WORKDIR /app

# Create a non-root application user
RUN groupadd --system --gid 10001 app \
    && useradd --system --uid 10001 \
       --gid app --home-dir /app app

# Copy only the executable JAR
COPY --from=build --chown=app:app \
    /workspace/target/*.jar /app/app.jar

# Run as a non-root user
USER app:app

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
